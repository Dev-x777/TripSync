import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import type { ActivityType, Category, PlaceStatus, Role } from "@/lib/types-mongoose";
type ReviewDecision = "APPROVE" | "REJECT" | "FLAG";

import { buildCatalogPreviewPlaces, cityCatalog, getLocalPhrasesForCity } from "@/lib/city-catalog";
import type { ItineraryRequestInput, ItineraryResponse, PlaceSubmissionInput } from "@/lib/schemas";
import { DEFAULT_EMAIL_TEMPLATES, DEFAULT_SITE_SETTINGS, HOME_STATS } from "@/lib/constants";
import { absoluteUrl, getScoreAfterApproval, normalizeCostLabel, slugify } from "@/lib/utils";

type DemoUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  contributorScore: number;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  bannedAt?: string | null;
};

type DemoPublicUser = Omit<DemoUser, "passwordHash">;

type DemoCity = {
  id: string;
  name: string;
  slug: string;
  country: string;
  summary: string;
  bestTimeToVisit: string;
  localTips: string[];
  heroImage: string;
  cardImage: string;
  lat: number;
  lng: number;
  featuredOrder?: number | null;
  createdAt: string;
  updatedAt: string;
};

type DemoPlaceTip = {
  id: string;
  authorId?: string | null;
  authorName: string;
  content: string;
  createdAt: string;
};

type DemoPlace = {
  id: string;
  title: string;
  description: string;
  submitterTip: string;
  city: string;
  citySlug: string;
  neighborhood?: string | null;
  lat: number;
  lng: number;
  category: Category;
  tags: string[];
  openingHours?: Record<string, unknown> | null;
  costRange: string;
  images: string[];
  status: PlaceStatus;
  verificationNote?: string | null;
  submitterId: string;
  cityRecordId?: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | null;
  isFeatured: boolean;
  tips: DemoPlaceTip[];
};

type DemoReview = {
  id: string;
  placeId: string;
  reviewerId: string;
  level: number;
  decision: ReviewDecision;
  comment?: string | null;
  createdAt: string;
};

type DemoItinerary = {
  id: string;
  shareToken: string;
  city: string;
  citySlug?: string | null;
  days: number;
  interests: string[];
  budget: string;
  pace: string;
  content: ItineraryResponse;
  userId?: string | null;
  cityRecordId?: string | null;
  createdAt: string;
};

type DemoSavedPlace = {
  userId: string;
  placeId: string;
  createdAt: string;
};

type DemoPasswordResetToken = {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
};

type DemoActivityLog = {
  id: string;
  actorId?: string | null;
  action: ActivityType;
  detail: string;
  entityId?: string | null;
  entityType?: string | null;
  createdAt: string;
};

type DemoSettings = typeof DEFAULT_SITE_SETTINGS & {
  featuredCities: string[];
  emailTemplates: typeof DEFAULT_EMAIL_TEMPLATES;
};

type DemoStore = {
  version: number;
  users: DemoUser[];
  cities: DemoCity[];
  places: DemoPlace[];
  reviews: DemoReview[];
  itineraries: DemoItinerary[];
  savedPlaces: DemoSavedPlace[];
  passwordResetTokens: DemoPasswordResetToken[];
  activityLogs: DemoActivityLog[];
  settings: DemoSettings;
};

const demoStorePath = path.join(os.tmpdir(), "tripsync-demo-store.json");
let demoStoreCache: DemoStore | null = null;
const DEMO_STORE_VERSION = 2;

const PLACEHOLDER_UPLOAD =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";

export const DEMO_LOGIN_CREDENTIALS = [
  { label: "Admin", email: "admin@tripsync.com", password: "admin123" },
  { label: "Explorer", email: "user@tripsync.com", password: "user123" },
];

function nowIso() {
  return new Date().toISOString();
}

function shiftIso({ days = 0, hours = 0, minutes = 0 }: { days?: number; hours?: number; minutes?: number }) {
  const value = new Date();
  value.setDate(value.getDate() - days);
  value.setHours(value.getHours() - hours);
  value.setMinutes(value.getMinutes() - minutes);
  return value.toISOString();
}

function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

function sortDesc<T extends { createdAt?: string; updatedAt?: string; approvedAt?: string | null }>(items: T[], field: "createdAt" | "updatedAt" | "approvedAt" = "createdAt") {
  return [...items].sort((a, b) => {
    const first = new Date((b[field] || b.updatedAt || b.createdAt || nowIso()) as string).getTime();
    const second = new Date((a[field] || a.updatedAt || a.createdAt || nowIso()) as string).getTime();
    return first - second;
  });
}

function cloneStore<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function publicUser(user: DemoUser | undefined | null): DemoPublicUser | null {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    contributorScore: user.contributorScore,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    bannedAt: user.bannedAt,
  };
}

function cityBySlug(cities: DemoCity[], slug: string) {
  return cities.find((city) => city.slug === slug);
}

function placeWithRelations(store: DemoStore, place: DemoPlace) {
  return {
    ...place,
    submittedBy: publicUser(store.users.find((user) => user.id === place.submitterId)),
    tips: place.tips,
  };
}

function activityWithActor(store: DemoStore, log: DemoActivityLog) {
  return {
    ...log,
    actor: publicUser(store.users.find((user) => user.id === log.actorId)),
  };
}

function normalizeStoreCurrency(store: DemoStore) {
  store.places = store.places.map((place) => ({
    ...place,
    costRange: normalizeCostLabel(place.costRange),
  }));

  store.itineraries = store.itineraries.map((itinerary) => ({
    ...itinerary,
    content: {
      ...itinerary.content,
      daysPlan: itinerary.content.daysPlan.map((day) => ({
        ...day,
        slots: day.slots.map((slot) => ({
          ...slot,
          estimatedCost: normalizeCostLabel(slot.estimatedCost),
        })),
      })),
    },
  }));

  return store;
}

function buildDemoItineraryContent(city: string, citySlug: string, days: number, places: DemoPlace[]): ItineraryResponse {
  const pool = places.length ? places : [];
  const daysPlan = Array.from({ length: days }, (_, index) => {
    const base = index * 3;
    const slots = [pool[base % pool.length], pool[(base + 1) % pool.length], pool[(base + 2) % pool.length]];

    return {
      day: index + 1,
      dayTheme: `${city} day ${index + 1}`,
      slots: slots.map((place, slotIndex) => ({
        slot: (slotIndex === 0 ? "Morning" : slotIndex === 1 ? "Afternoon" : "Evening") as "Morning" | "Afternoon" | "Evening",
        placeName: place?.title || `${city} neighborhood walk`,
        description:
          place?.description ||
          "An easy neighborhood-driven stop that blends local pace, practical routing, and enough room for spontaneous detours.",
        tips: place?.submitterTip || "Leave room for one extra nearby stop if the street energy feels right.",
        estimatedDuration: slotIndex === 1 ? "2-3 hours" : "90 minutes",
        estimatedCost: normalizeCostLabel(place?.costRange || "₹500–₹1,500"),
        lat: place?.lat || 0,
        lng: place?.lng || 0,
        isHiddenGem: place?.category === "HIDDEN_GEM",
        communityPlaceId: place?.id || null,
      })),
    };
  });

  return {
    city,
    days,
    bestTimeToVisit: "Late morning through golden hour works best for balancing neighborhood atmosphere and manageable crowds.",
    packingTips: [
      "Carry one light extra layer for temperature shifts across transit, rooftops, and interiors.",
      "Keep a small battery pack and offline maps ready for longer walking days.",
      "Leave one slot each day flexible so the city can surprise you.",
    ],
    localPhrases: getLocalPhrasesForCity(citySlug),
    daysPlan,
  };
}

async function seedUsers() {
  const createdAt = shiftIso({ days: 45 });
  const passwordHashes = await Promise.all(DEMO_LOGIN_CREDENTIALS.map((entry) => bcrypt.hash(entry.password, 10)));

  return [
    {
      id: "demo-admin",
      name: "Amina Rahal",
      email: DEMO_LOGIN_CREDENTIALS[0].email,
      passwordHash: passwordHashes[0],
      role: "ADMIN" as Role,
      contributorScore: 42,
      createdAt,
      updatedAt: createdAt,
      bannedAt: null,
    },
    {
      id: "demo-user",
      name: "Harper West",
      email: DEMO_LOGIN_CREDENTIALS[1].email,
      passwordHash: passwordHashes[1],
      role: "USER" as Role,
      contributorScore: 9,
      createdAt: shiftIso({ days: 12 }),
      updatedAt: shiftIso({ days: 12 }),
      bannedAt: null,
    },
  ] satisfies DemoUser[];
}

async function createSeedStore(): Promise<DemoStore> {
  const users = await seedUsers();
  const cities: DemoCity[] = cityCatalog.map((city, index) => ({
    id: `city-${city.slug}`,
    name: city.name,
    slug: city.slug,
    country: city.country,
    summary: city.summary,
    bestTimeToVisit: city.bestTimeToVisit,
    localTips: city.localTips,
    heroImage: city.heroImage,
    cardImage: city.cardImage,
    lat: city.lat,
    lng: city.lng,
    featuredOrder: index + 1,
    createdAt: shiftIso({ days: 90 }),
    updatedAt: shiftIso({ days: 5 + index }),
  }));

  const livePlaces: DemoPlace[] = [
    {
      id: "pl_tokyo_1",
      title: "Yanaka Alley Coffee Lab",
      description: "A tiny coffee bar hidden behind a florist, known by locals for slow pours and a calm pre-rush morning atmosphere.",
      submitterTip: "Go right after the flower deliveries clear and grab the back counter seat.",
      city: "Tokyo",
      citySlug: "tokyo",
      neighborhood: "Yanaka",
      lat: 35.727,
      lng: 139.766,
      category: "HIDDEN_GEM",
      tags: ["quiet", "coffee", "morning"],
      openingHours: null,
      costRange: "$5–$15",
      images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-user",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 15 }),
      updatedAt: shiftIso({ days: 3 }),
      approvedAt: shiftIso({ days: 3 }),
      isFeatured: true,
      tips: [
        {
          id: "tip_tokyo_1",
          authorName: "TripSync community",
          content: "Order the seasonal pour-over and linger for the quieter second half of the morning.",
          createdAt: shiftIso({ days: 2 }),
        },
      ],
    },
    {
      id: "pl_tokyo_2",
      title: "Shimokitazawa Vinyl Lane",
      description: "An easy afternoon drift through record stores, thrift racks, and side streets that feel far from central Tokyo's speed.",
      submitterTip: "Most of the best finds are downstairs or upstairs, not at street level.",
      city: "Tokyo",
      citySlug: "tokyo",
      neighborhood: "Shimokitazawa",
      lat: 35.6617,
      lng: 139.6687,
      category: "STREET_ART",
      tags: ["music", "shopping", "culture"],
      openingHours: null,
      costRange: "Free",
      images: ["https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-reviewer",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 21 }),
      updatedAt: shiftIso({ days: 5 }),
      approvedAt: shiftIso({ days: 5 }),
      isFeatured: true,
      tips: [],
    },
    {
      id: "pl_tokyo_3",
      title: "Meguro River Lantern Walk",
      description: "A soft evening riverside walk with neighborhood restaurants, pocket bridges, and a slower pace than the headline districts.",
      submitterTip: "Cross to the quieter side street for the best reflections right before dusk.",
      city: "Tokyo",
      citySlug: "tokyo",
      neighborhood: "Nakameguro",
      lat: 35.6435,
      lng: 139.6986,
      category: "VIEWPOINT",
      tags: ["walk", "night", "water"],
      openingHours: null,
      costRange: "Free",
      images: ["https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-editor",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 19 }),
      updatedAt: shiftIso({ days: 7 }),
      approvedAt: shiftIso({ days: 7 }),
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_barcelona_1",
      title: "Poblenou Atelier Courtyard",
      description: "A former industrial courtyard now filled with small studios, ceramics shelves, and a cafe crowd that stays local.",
      submitterTip: "Weekend mornings are best if you want open studios without the late-day noise.",
      city: "Barcelona",
      citySlug: "barcelona",
      neighborhood: "Poblenou",
      lat: 41.4035,
      lng: 2.2057,
      category: "HIDDEN_GEM",
      tags: ["design", "coffee", "craft"],
      openingHours: null,
      costRange: "$5–$15",
      images: ["https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-user",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 14 }),
      updatedAt: shiftIso({ days: 4 }),
      approvedAt: shiftIso({ days: 4 }),
      isFeatured: true,
      tips: [],
    },
    {
      id: "pl_barcelona_2",
      title: "Sant Antoni Vermut Counter",
      description: "A standing-room vermut bar where the menu is short, the crowd is local, and the vibe feels more neighborhood ritual than destination.",
      submitterTip: "Order whatever is being sliced at the bar and stay standing near the door.",
      city: "Barcelona",
      citySlug: "barcelona",
      neighborhood: "Sant Antoni",
      lat: 41.3794,
      lng: 2.1601,
      category: "LOCAL_FOOD",
      tags: ["vermut", "aperitif", "locals"],
      openingHours: null,
      costRange: "$5–$15",
      images: ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-reviewer",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 17 }),
      updatedAt: shiftIso({ days: 4 }),
      approvedAt: shiftIso({ days: 4 }),
      isFeatured: true,
      tips: [],
    },
    {
      id: "pl_barcelona_3",
      title: "Montjuic Mirador Staircase",
      description: "A less-crowded climb to layered city views, Mediterranean light, and a breezy pause above the denser center.",
      submitterTip: "Bring water and time your walk for the hour before sunset.",
      city: "Barcelona",
      citySlug: "barcelona",
      neighborhood: "Montjuic",
      lat: 41.3634,
      lng: 2.1587,
      category: "NATURE",
      tags: ["sunset", "view", "walking"],
      openingHours: null,
      costRange: "Free",
      images: ["https://images.unsplash.com/photo-1464790719320-516ecd75af6c?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-editor",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 23 }),
      updatedAt: shiftIso({ days: 6 }),
      approvedAt: shiftIso({ days: 6 }),
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_marrakech_1",
      title: "Riad Roof Mint Tea Set",
      description: "A rooftop pause above the medina with mint tea, soft shade, and the soundscape of the city drifting up from below.",
      submitterTip: "Late afternoon gives you the best mix of shade and call-to-prayer atmosphere.",
      city: "Marrakech",
      citySlug: "marrakech",
      neighborhood: "Medina",
      lat: 31.6291,
      lng: -7.9867,
      category: "HIDDEN_GEM",
      tags: ["rooftop", "tea", "sunset"],
      openingHours: null,
      costRange: "$5–$15",
      images: ["https://images.unsplash.com/photo-1518544889280-7d9f0f3b2939?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-user",
      cityRecordId: "city-marrakech",
      createdAt: shiftIso({ days: 11 }),
      updatedAt: shiftIso({ days: 3 }),
      approvedAt: shiftIso({ days: 3 }),
      isFeatured: true,
      tips: [],
    },
    {
      id: "pl_marrakech_2",
      title: "Ben Youssef Artisan Lane",
      description: "A quieter lane of small workshops where woodworkers and metal artisans still shape pieces by hand behind open doors.",
      submitterTip: "Walk slowly and listen; the sound of tools usually reveals the best rooms.",
      city: "Marrakech",
      citySlug: "marrakech",
      neighborhood: "Ben Youssef",
      lat: 31.6314,
      lng: -7.9895,
      category: "ARCHITECTURE",
      tags: ["craft", "heritage", "design"],
      openingHours: null,
      costRange: "Free",
      images: ["https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-reviewer",
      cityRecordId: "city-marrakech",
      createdAt: shiftIso({ days: 16 }),
      updatedAt: shiftIso({ days: 5 }),
      approvedAt: shiftIso({ days: 5 }),
      isFeatured: true,
      tips: [],
    },
    {
      id: "pl_marrakech_3",
      title: "Agdal Garden Date Walk",
      description: "A spacious green reset outside the tighter medina maze, especially good for travelers who want a calmer midpoint in the day.",
      submitterTip: "The light gets beautiful just before the garden quiets down in late afternoon.",
      city: "Marrakech",
      citySlug: "marrakech",
      neighborhood: "Agdal",
      lat: 31.606,
      lng: -7.9916,
      category: "NATURE",
      tags: ["garden", "rest", "outdoors"],
      openingHours: null,
      costRange: "Free",
      images: ["https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"],
      status: "LIVE",
      verificationNote: "Community verified",
      submitterId: "demo-editor",
      cityRecordId: "city-marrakech",
      createdAt: shiftIso({ days: 22 }),
      updatedAt: shiftIso({ days: 6 }),
      approvedAt: shiftIso({ days: 6 }),
      isFeatured: false,
      tips: [],
    },
  ];

  const generatedLivePlaces: DemoPlace[] = cityCatalog
    .filter((city) => !livePlaces.some((place) => place.citySlug === city.slug))
    .flatMap((city, cityIndex) =>
      buildCatalogPreviewPlaces(city, { count: 4, idPrefix: `demo-${city.slug}` }).map((place, placeIndex) => ({
        ...place,
        category: place.category as Category,
        status: "LIVE" as PlaceStatus,
        verificationNote: "Community verified",
        submitterId: placeIndex % 2 === 0 ? "demo-user" : "demo-reviewer",
        cityRecordId: `city-${city.slug}`,
        createdAt: shiftIso({ days: 11 + cityIndex + placeIndex }),
        updatedAt: shiftIso({ days: 2 + placeIndex }),
        approvedAt: shiftIso({ days: 2 + placeIndex }),
        tips: [],
      })),
    );

  const pipelinePlaces: DemoPlace[] = [
    {
      id: "pl_pending_1",
      title: "Koenji Neon Tea Cellar",
      description: "A basement tea-and-listening room where playlists move from ambient to jazz while regulars settle in after the commuter rush.",
      submitterTip: "The handwritten board near the stairwell usually lists the rare tea you actually want.",
      city: "Tokyo",
      citySlug: "tokyo",
      neighborhood: "Koenji",
      lat: 35.7056,
      lng: 139.6498,
      category: "HIDDEN_GEM",
      tags: ["tea", "music", "night"],
      openingHours: null,
      costRange: "$5–$15",
      images: [PLACEHOLDER_UPLOAD],
      status: "PENDING",
      verificationNote: null,
      submitterId: "demo-user",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 2, hours: 4 }),
      updatedAt: shiftIso({ days: 2, hours: 4 }),
      approvedAt: null,
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_pending_2",
      title: "Raval Window Sketch Bench",
      description: "A tiny square where illustrators and neighbors overlap at golden hour and the people-watching is half the point.",
      submitterTip: "Bring a takeaway coffee and sit long enough to catch the neighborhood rhythm changing.",
      city: "Barcelona",
      citySlug: "barcelona",
      neighborhood: "El Raval",
      lat: 41.3798,
      lng: 2.1682,
      category: "EXPERIENCE",
      tags: ["creative", "locals", "sunset"],
      openingHours: null,
      costRange: "Free",
      images: [PLACEHOLDER_UPLOAD],
      status: "PENDING",
      verificationNote: null,
      submitterId: "demo-user",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 1, hours: 8 }),
      updatedAt: shiftIso({ days: 1, hours: 8 }),
      approvedAt: null,
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_admin_pending_1",
      title: "Gueliz Lamp Workshop Passage",
      description: "A narrow passage of metalworkers and lamp shops where evening light bounces warmly across brass and glass.",
      submitterTip: "Go close to closing time when workshop doors stay open and the lights start getting tested.",
      city: "Marrakech",
      citySlug: "marrakech",
      neighborhood: "Gueliz",
      lat: 31.6349,
      lng: -8.005,
      category: "STREET_ART",
      tags: ["craft", "evening", "photography"],
      openingHours: null,
      costRange: "Free",
      images: [PLACEHOLDER_UPLOAD],
      status: "PENDING",
      verificationNote: null,
      submitterId: "demo-user",
      cityRecordId: "city-marrakech",
      createdAt: shiftIso({ days: 3 }),
      updatedAt: shiftIso({ days: 1 }),
      approvedAt: null,
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_admin_pending_2",
      title: "Poble-sec Vermouth Ladder",
      description: "A tucked-away staircase landing with a tiny standing counter and a crowd that spills into the lane before dinner.",
      submitterTip: "Stand near the chalkboard and order what the staff says is about to run out.",
      city: "Barcelona",
      citySlug: "barcelona",
      neighborhood: "Poble-sec",
      lat: 41.3733,
      lng: 2.165,
      category: "LOCAL_FOOD",
      tags: ["aperitif", "stairs", "locals"],
      openingHours: null,
      costRange: "$5–$15",
      images: [PLACEHOLDER_UPLOAD],
      status: "ADMIN_REVIEW",
      verificationNote: "Awaiting admin approval.",
      submitterId: "demo-user",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 4 }),
      updatedAt: shiftIso({ hours: 18 }),
      approvedAt: null,
      isFeatured: false,
      tips: [],
    },
    {
      id: "pl_admin_1",
      title: "Daikanyama After-Rain Terrace",
      description: "A leafy terrace with small design shops nearby and a post-rain mood that makes the whole block feel cinematic.",
      submitterTip: "Visit right after a drizzle when the sidewalks empty and the reflections are still there.",
      city: "Tokyo",
      citySlug: "tokyo",
      neighborhood: "Daikanyama",
      lat: 35.6486,
      lng: 139.7031,
      category: "VIEWPOINT",
      tags: ["design", "rain", "terrace"],
      openingHours: null,
      costRange: "Free",
      images: [PLACEHOLDER_UPLOAD],
      status: "ADMIN_REVIEW",
      verificationNote: "Editor approved and ready for final publish.",
      submitterId: "demo-user",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 5 }),
      updatedAt: shiftIso({ hours: 9 }),
      approvedAt: null,
      isFeatured: false,
      tips: [],
    },
  ];

  const places = [...livePlaces, ...generatedLivePlaces, ...pipelinePlaces];
  const itineraries: DemoItinerary[] = [
    {
      id: "itin_tokyo_1",
      shareToken: "share_tokyo_demo",
      city: "Tokyo",
      citySlug: "tokyo",
      days: 3,
      interests: ["Food", "Hidden Gems", "Architecture"],
      budget: "Mid-range",
      pace: "Balanced",
      content: buildDemoItineraryContent("Tokyo", "tokyo", 3, livePlaces.filter((place) => place.citySlug === "tokyo")),
      userId: "demo-user",
      cityRecordId: "city-tokyo",
      createdAt: shiftIso({ days: 4 }),
    },
    {
      id: "itin_barcelona_1",
      shareToken: "share_barcelona_demo",
      city: "Barcelona",
      citySlug: "barcelona",
      days: 2,
      interests: ["Art", "Food", "Nightlife"],
      budget: "Backpacker",
      pace: "Balanced",
      content: buildDemoItineraryContent("Barcelona", "barcelona", 2, livePlaces.filter((place) => place.citySlug === "barcelona")),
      userId: "demo-user",
      cityRecordId: "city-barcelona",
      createdAt: shiftIso({ days: 2 }),
    },
    {
      id: "itin_marrakech_1",
      shareToken: "share_marrakech_demo",
      city: "Marrakech",
      citySlug: "marrakech",
      days: 4,
      interests: ["History", "Wellness", "Hidden Gems"],
      budget: "Luxury",
      pace: "Relaxed",
      content: buildDemoItineraryContent("Marrakech", "marrakech", 4, livePlaces.filter((place) => place.citySlug === "marrakech")),
      userId: "demo-admin",
      cityRecordId: "city-marrakech",
      createdAt: shiftIso({ days: 1 }),
    },
  ];

  const generatedItineraries: DemoItinerary[] = cityCatalog
    .filter((city) => !itineraries.some((itinerary) => itinerary.citySlug === city.slug))
    .map((city, index) => ({
      id: `itin_${city.slug}_demo`,
      shareToken: `share_${city.slug}_demo`,
      city: city.name,
      citySlug: city.slug,
      days: index % 2 === 0 ? 3 : 2,
      interests: index % 2 === 0 ? ["Food", "Hidden Gems", "Architecture"] : ["Art", "Nature", "Local Life"],
      budget: index % 3 === 0 ? "Mid-range" : index % 3 === 1 ? "Backpacker" : "Luxury",
      pace: index % 2 === 0 ? "Balanced" : "Relaxed",
      content: buildDemoItineraryContent(city.name, city.slug, index % 2 === 0 ? 3 : 2, places.filter((place) => place.citySlug === city.slug)),
      userId: index % 2 === 0 ? "demo-user" : "demo-admin",
      cityRecordId: `city-${city.slug}`,
      createdAt: shiftIso({ days: 1 + index }),
    }));

  const reviews: DemoReview[] = [
    {
      id: "review_level1_demo",
      placeId: "pl_level1_1",
      reviewerId: "demo-reviewer",
      level: 1,
      decision: "APPROVE",
      comment: "Promising local detail. Needs one more reviewer.",
      createdAt: shiftIso({ days: 1, hours: 6 }),
    },
    {
      id: "review_level2_demo",
      placeId: "pl_level2_1",
      reviewerId: "demo-editor",
      level: 2,
      decision: "APPROVE",
      comment: "Copy tightened and category confirmed.",
      createdAt: shiftIso({ hours: 18 }),
    },
  ];

  const savedPlaces: DemoSavedPlace[] = [
    { userId: "demo-user", placeId: "pl_tokyo_1", createdAt: shiftIso({ days: 2 }) },
    { userId: "demo-user", placeId: "pl_barcelona_1", createdAt: shiftIso({ days: 1 }) },
  ];

  const activityLogs: DemoActivityLog[] = [
    {
      id: "activity_1",
      actorId: "demo-user",
      action: "PLACE_SUBMITTED",
      detail: "Koenji Neon Tea Cellar submitted for review",
      entityId: "pl_pending_1",
      entityType: "Place",
      createdAt: shiftIso({ days: 2, hours: 4 }),
    },
    {
      id: "activity_2",
      actorId: "demo-reviewer",
      action: "REVIEW_SUBMITTED",
      detail: "Level 1 review submitted for Gueliz Lamp Workshop Passage",
      entityId: "pl_level1_1",
      entityType: "Place",
      createdAt: shiftIso({ days: 1, hours: 6 }),
    },
    {
      id: "activity_3",
      actorId: "demo-user",
      action: "ITINERARY_GENERATED",
      detail: "Generated 2-day itinerary for Barcelona",
      entityId: "itin_barcelona_1",
      entityType: "Itinerary",
      createdAt: shiftIso({ days: 2 }),
    },
  ];

  return {
    version: DEMO_STORE_VERSION,
    users,
    cities,
    places,
    reviews,
    itineraries: [...itineraries, ...generatedItineraries],
    savedPlaces,
    passwordResetTokens: [],
    activityLogs,
    settings: {
      ...DEFAULT_SITE_SETTINGS,
      featuredCities: cities.slice(0, 6).map((city) => city.slug),
      emailTemplates: DEFAULT_EMAIL_TEMPLATES,
    },
  };
}

async function persistDemoStore(store: DemoStore) {
  demoStoreCache = cloneStore(store);
  await fs.writeFile(demoStorePath, JSON.stringify(store, null, 2), "utf8");
}

export async function readDemoStore() {
  if (demoStoreCache) {
    return cloneStore(demoStoreCache);
  }

  try {
    const raw = await fs.readFile(demoStorePath, "utf8");
    const parsed = normalizeStoreCurrency(JSON.parse(raw) as DemoStore);

    if (parsed.version !== DEMO_STORE_VERSION || parsed.cities.length < cityCatalog.length) {
      throw new Error("TripSync demo store is outdated.");
    }

    demoStoreCache = parsed;
    return cloneStore(parsed);
  } catch {
    const seeded = normalizeStoreCurrency(await createSeedStore());
    await persistDemoStore(seeded);
    return cloneStore(seeded);
  }
}

async function updateDemoStore(mutator: (store: DemoStore) => void | Promise<void>) {
  const store = await readDemoStore();
  await mutator(store);
  await persistDemoStore(store);
  return cloneStore(store);
}

function addActivity(store: DemoStore, action: ActivityType, detail: string, actorId?: string | null, entityId?: string | null, entityType?: string | null) {
  store.activityLogs.unshift({
    id: createId("activity"),
    actorId: actorId || null,
    action,
    detail,
    entityId: entityId || null,
    entityType: entityType || null,
    createdAt: nowIso(),
  });
  store.activityLogs = store.activityLogs.slice(0, 40);
}

// Auto-promotion removed: only USER and ADMIN roles exist now.

export async function getDemoUserByEmail(email: string) {
  const store = await readDemoStore();
  return publicUser(store.users.find((user) => user.email === email.toLowerCase()));
}

export async function getDemoUserById(id: string) {
  const store = await readDemoStore();
  return publicUser(store.users.find((user) => user.id === id));
}

export async function authenticateDemoUser(email: string, password: string) {
  const store = await readDemoStore();
  const user = store.users.find((entry) => entry.email === email.toLowerCase());

  if (!user || user.bannedAt) {
    return null;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    contributorScore: user.contributorScore,
    bannedAt: user.bannedAt ? new Date(user.bannedAt) : null,
  };
}

export async function createDemoUser(input: { name: string; email: string; password: string }): Promise<DemoPublicUser | null> {
  const email = input.email.toLowerCase();
  const existing = await getDemoUserByEmail(email);
  if (existing) {
    return null;
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  let createdUser: DemoPublicUser | null = null;

  await updateDemoStore((store) => {
    const now = nowIso();
    const user: DemoUser = {
      id: createId("user"),
      name: input.name,
      email,
      passwordHash,
      role: "USER",
      contributorScore: 0,
      avatarUrl: null,
      createdAt: now,
      updatedAt: now,
      bannedAt: null,
    };

    store.users.unshift(user);
    addActivity(store, "USER_REGISTERED", `${user.name} created an account`, user.id, user.id, "User");
    createdUser = publicUser(user);
  });

  return createdUser;
}

export async function createDemoPasswordReset(email: string) {
  const store = await readDemoStore();
  const user = store.users.find((entry) => entry.email === email.toLowerCase());

  if (!user) {
    return { ok: true };
  }

  const token = crypto.randomBytes(32).toString("hex");
  await updateDemoStore((draft) => {
    draft.passwordResetTokens = draft.passwordResetTokens.filter((entry) => entry.userId !== user.id);
    draft.passwordResetTokens.unshift({
      id: createId("reset"),
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      createdAt: nowIso(),
    });
  });

  return {
    ok: true,
    previewUrl: absoluteUrl(`/reset-password?token=${token}`),
  };
}

export async function resetDemoPassword(token: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  let succeeded = false;

  await updateDemoStore((store) => {
    const resetEntry = store.passwordResetTokens.find((entry) => entry.token === token);
    if (!resetEntry || new Date(resetEntry.expiresAt) < new Date()) {
      return;
    }

    const user = store.users.find((entry) => entry.id === resetEntry.userId);
    if (!user) {
      return;
    }

    user.passwordHash = passwordHash;
    user.updatedAt = nowIso();
    store.passwordResetTokens = store.passwordResetTokens.filter((entry) => entry.userId !== user.id);
    succeeded = true;
  });

  return succeeded;
}

export async function getDemoSiteSettings() {
  const store = await readDemoStore();
  return cloneStore(store.settings);
}

export async function updateDemoSettings(input: DemoSettings) {
  await updateDemoStore((store) => {
    store.settings = cloneStore(input);
    addActivity(store, "SETTINGS_UPDATED", "Admin updated site settings", "demo-admin", "site-settings", "AppSetting");
  });
}

function filterDemoPlaces(store: DemoStore, filters: Record<string, string | string[] | undefined>) {
  const city = typeof filters.city === "string" ? filters.city : undefined;
  const category = typeof filters.category === "string" ? (filters.category as Category) : undefined;
  const costRange = typeof filters.costRange === "string" ? filters.costRange : undefined;
  const normalizedCostRange = costRange ? normalizeCostLabel(costRange) : undefined;
  const hidden = filters.hidden === "true";
  const query = typeof filters.q === "string" ? filters.q.toLowerCase() : "";
  const tags = Array.isArray(filters.tags)
    ? filters.tags.map(String)
    : typeof filters.tags === "string"
      ? [filters.tags]
      : [];

  const places = store.places.filter((place) => {
    if (place.status !== "LIVE") {
      return false;
    }

    const haystack = [place.title, place.description, place.city, place.neighborhood || "", place.tags.join(" ")].join(" ").toLowerCase();
    return (
      (!city || place.citySlug === city) &&
      (!category || place.category === category) &&
      (!normalizedCostRange || normalizeCostLabel(place.costRange) === normalizedCostRange) &&
      (!hidden || place.category === "HIDDEN_GEM") &&
      (!tags.length || tags.every((tag) => place.tags.includes(tag))) &&
      (!query || haystack.includes(query))
    );
  });

  return {
    places: sortDesc(places, "approvedAt"),
    cities: sortDesc(store.cities, "updatedAt").sort((a, b) => a.name.localeCompare(b.name)),
    availableTags: Array.from(new Set(store.places.flatMap((place) => place.tags))).sort().slice(0, 16),
    activeFilters: { city, category, costRange: normalizedCostRange, hidden, query, tags },
  };
}

export async function listDemoCommunityPlaces(citySlug?: string) {
  const store = await readDemoStore();
  return store.places.filter((place) => place.status === "LIVE" && (!citySlug || place.citySlug === citySlug));
}

export async function getDemoHomepageData() {
  const store = await readDemoStore();
  const featuredCities = store.settings.featuredCities
    .map((slug) => store.cities.find((city) => city.slug === slug))
    .filter(Boolean)
    .slice(0, 6)
    .map((city) => ({
      ...city,
      _count: {
        places: store.places.filter((place) => place.citySlug === city?.slug && place.status === "LIVE").length,
      },
    }));

  return {
    featuredCities: featuredCities.length
      ? featuredCities
      : store.cities.map((city) => ({
        ...city,
        _count: { places: store.places.filter((place) => place.citySlug === city.slug && place.status === "LIVE").length },
      })),
    trendingPlaces: sortDesc(store.places.filter((place) => place.status === "LIVE"), "approvedAt").slice(0, 6),
    stats: HOME_STATS,
  };
}

export async function getDemoExploreData(filters: Record<string, string | string[] | undefined>) {
  const store = await readDemoStore();
  return filterDemoPlaces(store, filters);
}

export async function getDemoCityPageData(slug: string) {
  const store = await readDemoStore();
  const city = cityBySlug(store.cities, slug);
  if (!city) {
    return null;
  }

  return {
    city: {
      ...city,
      places: sortDesc(store.places.filter((place) => place.citySlug === slug && place.status === "LIVE"), "approvedAt"),
      itineraries: sortDesc(store.itineraries.filter((itinerary) => itinerary.citySlug === slug), "createdAt").slice(0, 6),
    },
    contributors: [...store.users]
      .sort((a, b) => b.contributorScore - a.contributorScore)
      .slice(0, 10)
      .map((user) => publicUser(user)),
  };
}

export async function getDemoPlacePageData(id: string) {
  const store = await readDemoStore();
  const place = store.places.find((entry) => entry.id === id);
  if (!place) {
    return null;
  }

  return {
    place: placeWithRelations(store, place),
    nearby: store.places.filter((entry) => entry.citySlug === place.citySlug && entry.id !== place.id && entry.status === "LIVE").slice(0, 6),
  };
}

export async function getDemoPublicItinerary(shareToken: string) {
  const store = await readDemoStore();
  return store.itineraries.find((entry) => entry.shareToken === shareToken) || null;
}

export async function getDemoAccountData(userId?: string) {
  const store = await readDemoStore();
  const fallbackUserId = userId || "demo-user";
  const user = store.users.find((entry) => entry.id === fallbackUserId) || store.users.find((entry) => entry.id === "demo-user")!;
  const submissions = sortDesc(store.places.filter((place) => place.submitterId === user.id), "createdAt");
  const itineraries = sortDesc(store.itineraries.filter((itinerary) => itinerary.userId === user.id), "createdAt");
  const savedIds = new Set(store.savedPlaces.filter((entry) => entry.userId === user.id).map((entry) => entry.placeId));
  const saved = store.places.filter((place) => savedIds.has(place.id));

  return {
    user: publicUser(user),
    submitted: submissions.length,
    approved: submissions.filter((item) => item.status === "LIVE").length,
    pending: submissions.filter((item) => !["LIVE", "REJECTED"].includes(item.status)).length,
    rejected: submissions.filter((item) => item.status === "REJECTED").length,
    itineraries,
    saved,
    submissions,
  };
}

export async function getDemoReviewQueues() {
  const store = await readDemoStore();
  const enrich = (places: DemoPlace[]) => places.map((place) => placeWithRelations(store, place));

  return {
    adminReview: enrich(sortDesc(store.places.filter((place) => ["PENDING", "ADMIN_REVIEW"].includes(place.status)), "createdAt")),
    allPlaces: enrich(sortDesc(store.places, "updatedAt")),
    users: store.users.map((user) => publicUser(user)),
    submissionsThisWeek: store.places.filter((place) => new Date(place.createdAt) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length,
    itinerariesToday: store.itineraries.filter((itinerary) => new Date(itinerary.createdAt) >= new Date(Date.now() - 24 * 60 * 60 * 1000)).length,
  };
}

export async function getDemoAdminDashboardData() {
  const queues = await getDemoReviewQueues();
  const store = await readDemoStore();

  return {
    ...queues,
    recentActivity: store.activityLogs.map((entry) => activityWithActor(store, entry)).slice(0, 20),
  };
}

export async function submitDemoPlace(payload: PlaceSubmissionInput, userId: string) {
  let createdId = "";

  await updateDemoStore((store) => {
    const city = store.cities.find((entry) => entry.slug === payload.citySlug || entry.name.toLowerCase() === payload.city.toLowerCase());
    const now = nowIso();
    const place: DemoPlace = {
      id: createId("place"),
      title: payload.title,
      description: payload.description,
      submitterTip: payload.submitterTip,
      city: payload.city,
      citySlug: payload.citySlug || slugify(payload.city),
      neighborhood: payload.neighborhood || null,
      lat: payload.lat,
      lng: payload.lng,
      category: payload.category,
      tags: payload.tags,
      openingHours: payload.openingHours || null,
      costRange: normalizeCostLabel(payload.costRange),
      images: payload.images.length ? payload.images : [PLACEHOLDER_UPLOAD],
      status: "PENDING",
      verificationNote: null,
      submitterId: userId,
      cityRecordId: city?.id || null,
      createdAt: now,
      updatedAt: now,
      approvedAt: null,
      isFeatured: false,
      tips: [],
    };

    store.places.unshift(place);
    createdId = place.id;
    addActivity(store, "PLACE_SUBMITTED", `${place.title} submitted for review`, userId, place.id, "Place");
  });

  return createdId;
}

export async function toggleDemoSavedPlace(userId: string, placeId: string) {
  let saved = false;

  await updateDemoStore((store) => {
    const existing = store.savedPlaces.find((entry) => entry.userId === userId && entry.placeId === placeId);
    if (existing) {
      store.savedPlaces = store.savedPlaces.filter((entry) => !(entry.userId === userId && entry.placeId === placeId));
      saved = false;
      return;
    }

    store.savedPlaces.unshift({ userId, placeId, createdAt: nowIso() });
    addActivity(store, "PLACE_SAVED", `Saved place ${placeId}`, userId, placeId, "Place");
    saved = true;
  });

  return saved;
}

export async function removeDemoSavedPlace(userId: string, placeId: string) {
  await updateDemoStore((store) => {
    store.savedPlaces = store.savedPlaces.filter((entry) => !(entry.userId === userId && entry.placeId === placeId));
  });
}

export async function deleteDemoItinerary(userId: string, itineraryId: string) {
  await updateDemoStore((store) => {
    store.itineraries = store.itineraries.filter((entry) => !(entry.id === itineraryId && entry.userId === userId));
  });
}

export async function createDemoItineraryRecord(input: ItineraryRequestInput, itinerary: ItineraryResponse, userId?: string | null) {
  const record: DemoItinerary = {
    id: createId("itin"),
    shareToken: createId("share"),
    city: input.city,
    citySlug: input.citySlug,
    days: input.days,
    interests: input.interests,
    budget: input.budget,
    pace: input.pace,
    content: itinerary,
    userId: userId || null,
    cityRecordId: null,
    createdAt: nowIso(),
  };

  await updateDemoStore((store) => {
    record.cityRecordId = store.cities.find((city) => city.slug === input.citySlug)?.id || null;
    store.itineraries.unshift(record);
    addActivity(store, "ITINERARY_GENERATED", `Generated ${input.days}-day itinerary for ${input.city}`, userId || null, record.id, "Itinerary");
  });

  return record;
}



export async function submitDemoAdminReview(userId: string, placeId: string, decision: "APPROVE" | "REJECT", comment: string) {
  await updateDemoStore(async (store) => {
    const reviewer = store.users.find((entry) => entry.id === userId);
    const place = store.places.find((entry) => entry.id === placeId);
    if (!reviewer || !place) {
      return;
    }

    store.reviews.unshift({
      id: createId("review"),
      placeId,
      reviewerId: userId,
      level: 3,
      decision,
      comment,
      createdAt: nowIso(),
    });

    place.verificationNote = comment || place.verificationNote || null;
    place.updatedAt = nowIso();

    if (decision === "APPROVE") {
      place.status = "LIVE";
      place.approvedAt = nowIso();
      const submitter = store.users.find((entry) => entry.id === place.submitterId);
      if (submitter) {
        submitter.contributorScore = getScoreAfterApproval(submitter.contributorScore);
        submitter.updatedAt = nowIso();
      }
      addActivity(store, "PLACE_APPROVED", `${place.title} approved and published`, userId, place.id, "Place");
      return;
    }

    place.status = "REJECTED";
    addActivity(store, "PLACE_REJECTED", `${place.title} rejected in admin review`, userId, place.id, "Place");
  });
}
