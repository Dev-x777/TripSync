import { NextResponse } from "next/server";

import { getLocationSuggestions } from "@/lib/location-search";
import { slugify } from "@/lib/utils";
import type { LocationSuggestion, LocationSuggestionMode } from "@/lib/location-types";

export const dynamic = "force-dynamic";

async function fetchNominatimSuggestions(query: string, limit: number): Promise<LocationSuggestion[]> {
  if (!query || query.length < 2) return [];

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", String(limit));
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("namedetails", "1");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "TripSync/1.0 (travel platform)",
        "Accept-Language": "en",
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    } as RequestInit);

    if (!res.ok) return [];
    const raw: any[] = await res.json();

    return raw.map((item) => {
      const addr = item.address || {};
      const cityName =
        addr.city || addr.town || addr.village || addr.county || addr.state || addr.country || "";
      const country = addr.country || "";
      const name = item.namedetails?.name || item.display_name?.split(",")[0] || query;
      const subtitle = [cityName, country].filter(Boolean).join(", ");
      const citySlug = slugify(cityName || name);

      // Classify kind based on OSM class
      const kind: LocationSuggestion["kind"] =
        item.class === "place" || item.class === "boundary"
          ? "city"
          : item.class === "highway" || item.class === "landuse"
          ? "neighborhood"
          : "place";

      return {
        id: `osm-${item.osm_type}-${item.osm_id}`,
        kind,
        value: name,
        label: name,
        subtitle,
        city: cityName || name,
        citySlug,
        country,
        neighborhood: null,
        // Extra fields for itinerary wizard / travel panel
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      } as LocationSuggestion & { lat: number; lng: number };
    });
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const mode = (searchParams.get("mode") === "city" ? "city" : "any") as LocationSuggestionMode;
  const limitValue = Number(searchParams.get("limit") || 8);
  const limit = Number.isFinite(limitValue) ? limitValue : 8;

  // Fetch TripSync internal suggestions + Nominatim global in parallel
  const [tripsyncSuggestions, nominatimSuggestions] = await Promise.allSettled([
    getLocationSuggestions(query, { mode, limit }),
    fetchNominatimSuggestions(query, 6),
  ]);

  const internal: LocationSuggestion[] =
    tripsyncSuggestions.status === "fulfilled" ? tripsyncSuggestions.value : [];
  const global: LocationSuggestion[] =
    nominatimSuggestions.status === "fulfilled" ? nominatimSuggestions.value : [];

  // Merge: deduplicate by label (prefer TripSync entries over OSM duplicates)
  const seen = new Set<string>();
  const merged: LocationSuggestion[] = [];

  for (const s of [...internal, ...global]) {
    const key = s.label.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(s);
    }
  }

  return NextResponse.json({ suggestions: merged.slice(0, limit + 4) });
}
