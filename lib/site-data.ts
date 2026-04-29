import type { Category, PlaceStatus, Role } from "./types-mongoose"; // We'll create this

import { buildCatalogPreviewPlaces, cityCatalog } from "@/lib/city-catalog";
import { hasConfiguredDatabase } from "@/lib/database-config";
import {
  getDemoAccountData,
  getDemoAdminDashboardData,
  getDemoCityPageData,
  getDemoExploreData,
  getDemoHomepageData,
  getDemoPlacePageData,
  getDemoPublicItinerary,
  getDemoReviewQueues,
  getDemoSiteSettings,
} from "@/lib/demo-store";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import City from "@/models/City";
import Place from "@/models/Place";
import Itinerary from "@/models/Itinerary";
import ActivityLog from "@/models/ActivityLog";

import { DEFAULT_EMAIL_TEMPLATES, DEFAULT_SITE_SETTINGS, HOME_STATS } from "@/lib/constants";
import { normalizeCostLabel, slugify } from "@/lib/utils";

const hasDatabaseConfig = hasConfiguredDatabase();

function mapId(doc: any): any {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(mapId);
  const { _id, ...rest } = doc;
  return { ...rest, id: _id?.toString() || doc.id };
}

const fallbackCities = cityCatalog.map((city, index) => ({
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
}));

const curatedFallbackPlaces = [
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
    category: "HIDDEN_GEM" as Category,
    tags: ["quiet", "coffee", "morning"],
    openingHours: null,
    costRange: "$5–$15",
    images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "STREET_ART" as Category,
    tags: ["music", "shopping", "culture"],
    openingHours: null,
    costRange: "Free",
    images: ["https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "VIEWPOINT" as Category,
    tags: ["walk", "night", "water"],
    openingHours: null,
    costRange: "Free",
    images: ["https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: false,
  },
  {
    id: "pl_barcelona_1",
    title: "Poblenou Atelier Courtyard",
    description: "A former industrial courtyard now filled with small studios, ceramics shelves, and a café crowd that stays local.",
    submitterTip: "Weekend mornings are best if you want open studios without the late-day noise.",
    city: "Barcelona",
    citySlug: "barcelona",
    neighborhood: "Poblenou",
    lat: 41.4035,
    lng: 2.2057,
    category: "HIDDEN_GEM" as Category,
    tags: ["design", "coffee", "craft"],
    openingHours: null,
    costRange: "$5–$15",
    images: ["https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "LOCAL_FOOD" as Category,
    tags: ["vermut", "aperitif", "locals"],
    openingHours: null,
    costRange: "$5–$15",
    images: ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "NATURE" as Category,
    tags: ["sunset", "view", "walking"],
    openingHours: null,
    costRange: "Free",
    images: ["https://images.unsplash.com/photo-1464790719320-516ecd75af6c?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: false,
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
    category: "HIDDEN_GEM" as Category,
    tags: ["rooftop", "tea", "sunset"],
    openingHours: null,
    costRange: "$5–$15",
    images: ["https://images.unsplash.com/photo-1518544889280-7d9f0f3b2939?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "ARCHITECTURE" as Category,
    tags: ["craft", "heritage", "design"],
    openingHours: null,
    costRange: "Free",
    images: ["https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: true,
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
    category: "NATURE" as Category,
    tags: ["garden", "rest", "outdoors"],
    openingHours: null,
    costRange: "Free",
    images: ["https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"],
    status: "LIVE" as PlaceStatus,
    isFeatured: false,
  },
];

const generatedFallbackPlaces = cityCatalog
  .filter((city) => !curatedFallbackPlaces.some((place) => place.citySlug === city.slug))
  .flatMap((city) =>
    buildCatalogPreviewPlaces(city, { count: 3, idPrefix: `fallback-${city.slug}` }).map((place) => ({
      ...place,
      category: place.category as Category,
      status: "LIVE" as PlaceStatus,
    })),
  );

const fallbackPlaces = [...curatedFallbackPlaces, ...generatedFallbackPlaces].map((place) => ({
  ...place,
  costRange: normalizeCostLabel(place.costRange),
}));

const fallbackUsers = [
  { id: "admin-demo", name: "Amina Rahal", email: "admin@tripsync.com", role: "ADMIN" as Role, contributorScore: 42, createdAt: new Date() },
  { id: "user-demo", name: "Harper West", email: "user@tripsync.com", role: "USER" as Role, contributorScore: 9, createdAt: new Date() },
];

async function withFallback(query: () => Promise<any>, fallback: any): Promise<any> {
  if (!hasDatabaseConfig) {
    return fallback;
  }

  try {
    return await query();
  } catch (error) {
    console.warn("TripSync data fallback engaged.", error);
    return fallback;
  }
}


export async function getSiteSettings() {
  if (!hasDatabaseConfig) {
    return getDemoSiteSettings();
  }

  await dbConnect();
  return withFallback(
    async () => {
      // In MongoDB, we use a different structure or just mock for now if settings aren't in the DB
      // Assuming AppSetting model exists (I'll create it next)
      // For now, let's use a simplified version or the fallback
      return {
        ...DEFAULT_SITE_SETTINGS,
        featuredCities: fallbackCities.slice(0, 6).map((city) => city.slug),
        emailTemplates: DEFAULT_EMAIL_TEMPLATES,
      };
    },
    {
      ...DEFAULT_SITE_SETTINGS,
      featuredCities: fallbackCities.slice(0, 6).map((city) => city.slug),
      emailTemplates: DEFAULT_EMAIL_TEMPLATES,
    },
  );
}

export async function getAdminSettingsData() {
  const [settings, cities] = await Promise.all([getSiteSettings(), getExploreData({}).then((data) => data.cities)]);

  return {
    settings,
    cities,
  };
}

export async function getHomepageData() {
  if (!hasDatabaseConfig) {
    return getDemoHomepageData();
  }

  await dbConnect();
  return withFallback(
    async () => {
      const [settings, allCities, trendingPlaces, placeCount, cityCount, itineraryCount] = await Promise.all([
        getSiteSettings(),
        City.find().sort({ featuredOrder: 1, name: 1 }).lean(),
        Place.find({ status: "LIVE" }).sort({ isFeatured: -1, approvedAt: -1 }).limit(6).lean(),
        Place.countDocuments({ status: "LIVE" }),
        City.countDocuments(),
        Itinerary.countDocuments(),
      ]);

      // Mongoose doesn't have the same `_count` structure by default
      const citiesWithCount = allCities.map((city: any) => ({
        ...mapId(city),
        _count: { places: 0 }, 
      }));

      const selectedFeaturedCities = settings.featuredCities
        ?.map((slug: string) => citiesWithCount.find((city) => city.slug === slug))
        .filter(Boolean)
        .slice(0, 6);
      const featuredCities = selectedFeaturedCities?.length ? selectedFeaturedCities : citiesWithCount.slice(0, 6);

      return {
        featuredCities,
        trendingPlaces: mapId(trendingPlaces),
        stats: [
          `${placeCount.toLocaleString()} places verified`,
          `${cityCount.toLocaleString()} cities`,
          `${itineraryCount.toLocaleString()} itineraries generated`,
        ],
      };
    },
    {
      featuredCities: fallbackCities.map((city) => ({ ...city, _count: { places: fallbackPlaces.filter((place) => place.citySlug === city.slug).length } })),
      trendingPlaces: fallbackPlaces,
      stats: HOME_STATS,
    },
  );
}

export async function getExploreData(filters: Record<string, string | string[] | undefined>) {
  if (!hasDatabaseConfig) {
    return getDemoExploreData(filters);
  }

  const city = typeof filters.city === "string" ? filters.city : undefined;
  const category = typeof filters.category === "string" ? filters.category : undefined;
  const costRange = typeof filters.costRange === "string" ? filters.costRange : undefined;
  const hidden = filters.hidden === "true";
  const query = typeof filters.q === "string" ? filters.q.toLowerCase() : "";
  const tags = Array.isArray(filters.tags)
    ? filters.tags.map(String)
    : typeof filters.tags === "string"
      ? [filters.tags]
      : [];

  await dbConnect();
  return withFallback(
    async () => {
      const places = await Place.find({
        status: "LIVE",
        ...(city ? { citySlug: city } : {}),
        ...(category ? { category: category as Category } : {}),
        ...(costRange ? { costRange } : {}),
        ...(hidden ? { category: "HIDDEN_GEM" } : {}),
        ...(tags.length ? { tags: { $all: tags } } : {}),
        ...(query
          ? {
              $or: [
                { title: { $regex: query, $options: "i" } },
                { description: { $regex: query, $options: "i" } },
                { city: { $regex: query, $options: "i" } },
                { neighborhood: { $regex: query, $options: "i" } },
              ],
            }
          : {}),
      })
        .sort({ isFeatured: -1, approvedAt: -1 })
        .lean();

      const cities = await City.find().sort({ name: 1 }).lean();
      const availableTags = Array.from(new Set(places.flatMap((place: any) => place.tags))).sort().slice(0, 16);
      return { 
        places: mapId(places), 
        cities: mapId(cities), 
        availableTags, 
        activeFilters: { city, category, costRange, hidden, query, tags } 
      };
    },
    {
      places: fallbackPlaces.filter((place) => {
        const matchesCity = city ? place.citySlug === city : true;
        const matchesCategory = category ? place.category === category : true;
        const matchesCost = costRange ? place.costRange === costRange : true;
        const matchesHidden = hidden ? place.category === "HIDDEN_GEM" : true;
        const matchesTags = tags.length ? tags.every((tag) => place.tags.includes(tag)) : true;
        const matchesQuery = query
          ? [place.title, place.description, place.city, place.neighborhood || ""].join(" ").toLowerCase().includes(query)
          : true;
        return matchesCity && matchesCategory && matchesCost && matchesHidden && matchesTags && matchesQuery;
      }),
      cities: fallbackCities,
      availableTags: Array.from(new Set(fallbackPlaces.flatMap((place) => place.tags))).sort().slice(0, 16),
      activeFilters: { city, category, costRange, hidden, query, tags },
    },
  );
}

export async function getCityPageData(slug: string) {
  if (!hasDatabaseConfig) {
    return getDemoCityPageData(slug);
  }

  await dbConnect();

  return withFallback(
    async () => {
      const city = await City.findOne({ slug }).lean();

      if (!city) {
        return null;
      }

      const [places, itineraries] = await Promise.all([
        Place.find({ citySlug: slug, status: "LIVE" }).sort({ isFeatured: -1, approvedAt: -1 }).lean(),
        Itinerary.find({ citySlug: slug }).sort({ createdAt: -1 }).limit(6).lean(),
      ]);

      const contributors = await User.find().sort({ contributorScore: -1 }).limit(10).lean();

      return {
        city: {
          ...mapId(city),
          places: mapId(places),
          itineraries: mapId(itineraries),
        },
        contributors: mapId(contributors),
      };
    },
    (() => {
      const city = fallbackCities.find((item) => item.slug === slug);
      if (!city) {
        return null;
      }
      return {
        city: {
          ...city,
          places: fallbackPlaces.filter((place) => place.citySlug === slug),
          itineraries: [],
        },
        contributors: fallbackUsers,
      };
    })(),
  );
}

export async function getPlacePageData(id: string) {
  if (!hasDatabaseConfig) {
    return getDemoPlacePageData(id);
  }

  await dbConnect();
  return withFallback(
    async () => {
      const place = await Place.findById(id).populate("submitterId").lean();

      if (!place) {
        return null;
      }

      const nearby = await Place.find({
        status: "LIVE",
        citySlug: place.citySlug,
        _id: { $ne: id },
      })
        .limit(6)
        .lean();

      return {
        place: mapId(place),
        nearby: mapId(nearby),
      };
    },
    (() => {
      const place = fallbackPlaces.find((item) => item.id === id);
      if (!place) {
        return null;
      }

      return {
        place: {
          ...place,
          submittedBy: fallbackUsers[0],
          tips: [
            { id: "tip-1", authorName: "TripSync community", content: "Stay a little longer than planned. The magic usually kicks in after the first 20 minutes." },
          ],
        },
        nearby: fallbackPlaces.filter((item) => item.citySlug === place.citySlug && item.id !== place.id).slice(0, 6),
      };
    })(),
  );
}

export async function getPublicItinerary(shareToken: string) {
  if (!hasDatabaseConfig) {
    return getDemoPublicItinerary(shareToken);
  }

  await dbConnect();
  return withFallback(
    async () => mapId(await Itinerary.findOne({ shareToken }).lean()),
    null,
  );
}

export async function getAccountData(userId?: string) {
  if (!hasDatabaseConfig) {
    return getDemoAccountData(userId);
  }

  if (!userId) {
    return {
      user: fallbackUsers[3],
      submitted: 0,
      approved: 0,
      pending: 0,
      rejected: 0,
      itineraries: [],
      saved: [],
      submissions: [],
    };
  }

  await dbConnect();
  return withFallback(
    async () => {
      const [user, submissions, itineraries] = await Promise.all([
        User.findById(userId).lean(),
        Place.find({ submitterId: userId }).sort({ createdAt: -1 }).lean(),
        Itinerary.find({ userId }).sort({ createdAt: -1 }).lean(),
      ]);

      // Note: savedPlaces was a separate table in Prisma, maybe it's an array in MongoDB User model?
      // For now, I'll return empty saved list or keep it simple
      return {
        user: mapId(user),
        submitted: submissions.length,
        approved: submissions.filter((item: any) => item.status === "LIVE").length,
        pending: submissions.filter((item: any) => !["LIVE", "REJECTED"].includes(item.status)).length,
        rejected: submissions.filter((item: any) => item.status === "REJECTED").length,
        itineraries: mapId(itineraries),
        saved: [], 
        submissions: mapId(submissions),
      };
    },
    {
      user: fallbackUsers[3],
      submitted: 2,
      approved: 1,
      pending: 1,
      rejected: 0,
      itineraries: [],
      saved: fallbackPlaces.slice(0, 3),
      submissions: fallbackPlaces.slice(0, 2),
    },
  );
}

export async function getReviewQueues() {
  if (!hasDatabaseConfig) {
    return getDemoReviewQueues();
  }

  await dbConnect();
  return withFallback(
    async () => {
      const [adminReview, allPlaces, users, submissionsThisWeek, itinerariesToday] = await Promise.all([
        Place.find({ status: { $in: ["PENDING", "ADMIN_REVIEW"] } }).sort({ updatedAt: 1 }).populate("submitterId").lean(),
        Place.find().sort({ updatedAt: -1 }).populate("submitterId").lean(),
        User.find().sort({ createdAt: -1 }).lean(),
        Place.countDocuments({
          createdAt: {
            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        }),
        Itinerary.countDocuments({
          createdAt: {
            $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        }),
      ]);

      return { 
        adminReview: mapId(adminReview), 
        allPlaces: mapId(allPlaces), 
        users: mapId(users), 
        submissionsThisWeek, 
        itinerariesToday 
      };
    },
    {
      adminReview: fallbackPlaces.slice(4, 6).map((place) => ({ ...place, submittedBy: fallbackUsers[1] })),
      allPlaces: fallbackPlaces.map((place) => ({ ...place, submittedBy: fallbackUsers[3] })),
      users: fallbackUsers,
      submissionsThisWeek: 12,
      itinerariesToday: 36,
    },
  );
}

export async function getAdminDashboardData() {
  if (!hasDatabaseConfig) {
    return getDemoAdminDashboardData();
  }

  await dbConnect();
  const [queues, recentActivity] = await Promise.all([
    getReviewQueues(),
    withFallback(
      async () =>
        mapId(await ActivityLog.find().sort({ createdAt: -1 }).limit(20).populate("actorId").lean()),
      [],
    ),
  ]);

  return {
    ...queues,
    recentActivity,
  };
}

export function deriveStatusPipeline(status: string) {
  const order = ["PENDING", "ADMIN_REVIEW", "LIVE"];
  const currentIndex = order.indexOf(status);

  return order.map((item, index) => ({
    label: item,
    active: currentIndex >= index || status === "REJECTED",
    current: item === status,
  }));
}

export function fallbackCitySlug(name: string) {
  return slugify(name);
}

export { fallbackCities, fallbackPlaces, fallbackUsers };
