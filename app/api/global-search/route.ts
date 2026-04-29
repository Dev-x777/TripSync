import { NextResponse } from "next/server";

import { cityCatalog } from "@/lib/city-catalog";
import { hasConfiguredDatabase } from "@/lib/database-config";
import { listDemoCommunityPlaces } from "@/lib/demo-store";
import dbConnect from "@/lib/mongoose";
import Place from "@/models/Place";

export const dynamic = "force-dynamic";

type GlobalSearchResult = {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  type: string;
  category: string;
  country: string;
  city: string;
  importance: number;
  boundingBox?: number[];
  href?: string;
  source: "tripsync" | "global";
};

type SearchableTripSyncPlace = {
  id: string;
  title: string;
  description: string;
  city: string;
  citySlug: string;
  neighborhood?: string | null;
  lat: number;
  lng: number;
  category: string;
  tags?: string[];
};

function normalize(value: string) {
  return value.toLowerCase().trim();
}

function scoreMatch(query: string, candidate: string) {
  const normalizedCandidate = normalize(candidate);

  if (!normalizedCandidate) {
    return 0;
  }

  if (normalizedCandidate === query) {
    return 120;
  }

  if (normalizedCandidate.startsWith(query)) {
    return 95;
  }

  if (normalizedCandidate.split(/[\s,-]+/).some((part) => part.startsWith(query))) {
    return 70;
  }

  if (normalizedCandidate.includes(query)) {
    return 45;
  }

  return 0;
}

function scoreTripSyncPlace(query: string, place: SearchableTripSyncPlace) {
  return (
    scoreMatch(query, place.title) * 2 +
    scoreMatch(query, place.city) +
    scoreMatch(query, place.neighborhood || "") +
    (place.tags?.some((tag) => normalize(tag).includes(query)) ? 30 : 0) +
    (normalize(place.description).includes(query) ? 18 : 0)
  );
}

function scoreTripSyncCity(query: string, city: { name: string; country: string; slug: string }) {
  return (
    scoreMatch(query, city.name) * 2 +
    scoreMatch(query, city.country) +
    scoreMatch(query, city.slug.replace(/-/g, " "))
  );
}

function dedupeResults(results: GlobalSearchResult[]) {
  const seen = new Set<string>();

  return results.filter((result) => {
    const key = `${normalize(result.name)}:${normalize(result.city || result.subtitle)}:${result.source}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

async function fetchTripSyncPlaces(query: string, limit: number) {
  if (hasConfiguredDatabase()) {
    try {
      await dbConnect();
      const places = await Place.find({
        status: "LIVE",
        $or: [
          { title: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
          { city: { $regex: query, $options: "i" } },
          { neighborhood: { $regex: query, $options: "i" } },
          { tags: { $elemMatch: { $regex: query, $options: "i" } } },
        ],
      })
        .sort({ isFeatured: -1, approvedAt: -1 })
        .limit(limit * 2)
        .lean();

      return places.map((place: any) => ({
        id: place._id?.toString() || place.id,
        title: place.title,
        description: place.description,
        city: place.city,
        citySlug: place.citySlug,
        neighborhood: place.neighborhood,
        lat: place.lat,
        lng: place.lng,
        category: place.category,
        tags: place.tags,
      })) as SearchableTripSyncPlace[];
    } catch {
      return [];
    }
  }

  const demoPlaces = await listDemoCommunityPlaces();
  return demoPlaces.map((place: any) => ({
    id: place.id,
    title: place.title,
    description: place.description,
    city: place.city,
    citySlug: place.citySlug,
    neighborhood: place.neighborhood,
    lat: place.lat,
    lng: place.lng,
    category: place.category,
    tags: place.tags,
  })) as SearchableTripSyncPlace[];
}

async function fetchNominatimResults(query: string, limit: number): Promise<GlobalSearchResult[]> {
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", String(limit));
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("extratags", "1");
    url.searchParams.set("namedetails", "1");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "TripSync/1.0 (travel platform)",
        "Accept-Language": "en",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    } as RequestInit);

    if (!res.ok) {
      return [];
    }

    const raw: any[] = await res.json();

    return raw.map((item) => {
      const addr = item.address || {};
      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.county ||
        addr.state ||
        addr.country ||
        "";
      const country = addr.country || "";
      const displayName = item.namedetails?.name || item.display_name?.split(",")[0] || query;
      const subtitle = [city, country].filter(Boolean).join(", ");

      return {
        id: `osm-${item.osm_type}-${item.osm_id}`,
        name: displayName,
        subtitle,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type,
        category: item.class,
        country,
        city,
        importance: item.importance,
        boundingBox: item.boundingbox?.map(Number),
        source: "global" as const,
      };
    });
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "24"), 1), 40);

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const normalizedQuery = normalize(q);

  const [tripSyncPlaces, nominatimResults] = await Promise.all([
    fetchTripSyncPlaces(q, limit),
    fetchNominatimResults(q, limit),
  ]);

  const rankedTripSyncPlaces = tripSyncPlaces
    .map((place) => ({
      score: scoreTripSyncPlace(normalizedQuery, place),
      result: {
        id: `tripsync-place-${place.id}`,
        name: place.title,
        subtitle: [place.city, place.neighborhood, "TripSync place"].filter(Boolean).join(" · "),
        lat: place.lat,
        lng: place.lng,
        type: "tripsync-place",
        category: place.category,
        country: "",
        city: place.city,
        importance: 1000,
        href: `/place/${place.id}`,
        source: "tripsync" as const,
      },
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.result);

  const rankedTripSyncCities = cityCatalog
    .map((city) => ({
      score: scoreTripSyncCity(normalizedQuery, city),
      result: {
        id: `tripsync-city-${city.slug}`,
        name: city.name,
        subtitle: `${city.country} · TripSync city guide`,
        lat: city.lat,
        lng: city.lng,
        type: "tripsync-city",
        category: "TRIPSYNC_CITY",
        country: city.country,
        city: city.name,
        importance: 900,
        href: `/city/${city.slug}`,
        source: "tripsync" as const,
      },
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.result);

  const results = dedupeResults([
    ...rankedTripSyncPlaces,
    ...rankedTripSyncCities,
    ...nominatimResults,
  ]).slice(0, limit);

  return NextResponse.json({ results });
}
