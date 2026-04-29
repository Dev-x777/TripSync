import { cityCatalog } from "@/lib/city-catalog";
import { hasConfiguredDatabase } from "@/lib/database-config";
import { listDemoCommunityPlaces } from "@/lib/demo-store";
import { type LocationSuggestion, type LocationSuggestionMode } from "@/lib/location-types";
import dbConnect from "@/lib/mongoose";
import City from "@/models/City";
import Place from "@/models/Place";
import { slugify } from "@/lib/utils";

const hasDatabaseConfig = hasConfiguredDatabase();

function mapId(doc: any): any {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(mapId);
  const { _id, ...rest } = doc;
  return { ...rest, id: _id?.toString() || doc.id };
}

type SearchablePlace = {
  id: string;
  title: string;
  description: string;
  city: string;
  citySlug: string;
  neighborhood?: string | null;
  lat: number;
  lng: number;
  tags?: string[];
  category?: string;
};

type SearchableCity = {
  id: string;
  name: string;
  slug: string;
  country: string;
  lat?: number;
  lng?: number;
};

function normalizeValue(value: string) {
  return value.toLowerCase().trim();
}

function scoreMatch(query: string, candidate: string) {
  if (!query) {
    return 1;
  }

  const normalizedCandidate = normalizeValue(candidate);

  if (!normalizedCandidate) {
    return 0;
  }

  if (normalizedCandidate === query) {
    return 120;
  }

  if (normalizedCandidate.startsWith(query)) {
    return 90;
  }

  if (normalizedCandidate.split(/[\s,-]+/).some((part) => part.startsWith(query))) {
    return 70;
  }

  if (normalizedCandidate.includes(query)) {
    return 45;
  }

  return 0;
}

function rankCity(query: string, city: SearchableCity) {
  return Math.max(
    scoreMatch(query, city.name),
    scoreMatch(query, city.country),
    scoreMatch(query, `${city.name} ${city.country}`),
    scoreMatch(query, city.slug.replace(/-/g, " ")),
  );
}

function rankPlace(query: string, place: SearchablePlace, citySlug?: string | null) {
  const queryScore =
    scoreMatch(query, place.title) * 2 +
    scoreMatch(query, place.neighborhood || "") +
    scoreMatch(query, place.city) +
    (place.tags?.some((tag) => normalizeValue(tag).includes(query)) ? 30 : 0) +
    (normalizeValue(place.description).includes(query) ? 18 : 0);

  const cityScore = citySlug && place.citySlug === citySlug ? 36 : 0;
  const hiddenGemBonus = place.category === "HIDDEN_GEM" ? 6 : 0;

  return queryScore + cityScore + hiddenGemBonus;
}

function buildCitySuggestion(city: SearchableCity): LocationSuggestion {
  return {
    id: `city-${city.slug}`,
    kind: "city",
    value: city.name,
    label: city.name,
    subtitle: `${city.country} city guide`,
    city: city.name,
    citySlug: city.slug,
    country: city.country,
    neighborhood: null,
    lat: city.lat,
    lng: city.lng,
  };
}

function buildPlaceSuggestion(place: SearchablePlace): LocationSuggestion {
  return {
    id: `place-${place.id}`,
    kind: "place",
    value: place.title,
    label: place.title,
    subtitle: [place.city, place.neighborhood].filter(Boolean).join(" · "),
    city: place.city,
    citySlug: place.citySlug,
    country: null,
    neighborhood: place.neighborhood || null,
    lat: place.lat,
    lng: place.lng,
  };
}

function buildNeighborhoodSuggestions(places: SearchablePlace[]) {
  const seen = new Set<string>();
  const suggestions: LocationSuggestion[] = [];

  for (const place of places) {
    if (!place.neighborhood) {
      continue;
    }

    const key = `${place.citySlug}:${normalizeValue(place.neighborhood)}`;
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    suggestions.push({
      id: `area-${place.citySlug}-${slugify(place.neighborhood)}`,
      kind: "neighborhood",
      value: place.neighborhood,
      label: place.neighborhood,
      subtitle: `Neighborhood in ${place.city}`,
      city: place.city,
      citySlug: place.citySlug,
      country: null,
      neighborhood: place.neighborhood,
      lat: place.lat,
      lng: place.lng,
    });
  }

  return suggestions;
}

function dedupeSuggestions(suggestions: LocationSuggestion[]) {
  const seen = new Set<string>();
  return suggestions.filter((suggestion) => {
    const key = `${suggestion.kind}:${normalizeValue(suggestion.label)}:${suggestion.citySlug || ""}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export function findCatalogCityBySlug(citySlug?: string | null) {
  if (!citySlug) {
    return null;
  }

  return cityCatalog.find((city) => city.slug === citySlug) || null;
}

export function getLocationContext(
  label: string,
  citySlug?: string | null,
  places: Array<{ city?: string | null; citySlug?: string | null }> = [],
) {
  const focusLabel = label.trim();
  const catalogCity = findCatalogCityBySlug(citySlug);
  const inferredCity =
    catalogCity?.name ||
    places.find((place) => place.citySlug === citySlug && place.city)?.city ||
    places.find((place) => place.city)?.city ||
    focusLabel;
  const isFocusedPlace = normalizeValue(focusLabel) !== normalizeValue(inferredCity);

  return {
    focusLabel,
    cityName: inferredCity,
    headline: isFocusedPlace ? `${focusLabel} in ${inferredCity}` : inferredCity,
    isFocusedPlace,
  };
}

export function filterPlacesForLocation<T extends SearchablePlace>(
  places: T[],
  queryLabel: string,
  citySlug?: string | null,
  limit = 18,
) {
  const normalizedQuery = normalizeValue(queryLabel);

  return [...places]
    .filter((place) => {
      if (!normalizedQuery && !citySlug) {
        return true;
      }

      const haystack = [
        place.title,
        place.description,
        place.city,
        place.neighborhood || "",
        place.tags?.join(" ") || "",
      ]
        .join(" ")
        .toLowerCase();

      return (citySlug ? place.citySlug === citySlug : false) || haystack.includes(normalizedQuery);
    })
    .sort((left, right) => rankPlace(normalizedQuery, right, citySlug) - rankPlace(normalizedQuery, left, citySlug))
    .slice(0, limit);
}

export async function getLocationSuggestions(query: string, options?: { mode?: LocationSuggestionMode; limit?: number }) {
  const mode = options?.mode || "any";
  const limit = Math.min(Math.max(options?.limit || 8, 1), 12);
  const normalizedQuery = normalizeValue(query);

  let cities: SearchableCity[] = cityCatalog.map((city) => ({
    id: `city-${city.slug}`,
    name: city.name,
    slug: city.slug,
    country: city.country,
    lat: city.lat,
    lng: city.lng,
  }));
  let places: SearchablePlace[] = [];

  if (hasDatabaseConfig) {
    try {
      await dbConnect();
      const [dbCities, dbPlaces] = await Promise.all([
        City.find(
          normalizedQuery
            ? {
                $or: [
                  { name: { $regex: normalizedQuery, $options: "i" } },
                  { country: { $regex: normalizedQuery, $options: "i" } },
                ],
              }
            : {},
        )
          .sort({ featuredOrder: 1, name: 1 })
          .limit(10)
          .lean(),
        mode === "any" && normalizedQuery.length >= 2
          ? Place.find({
              status: "LIVE",
              $or: [
                { title: { $regex: normalizedQuery, $options: "i" } },
                { description: { $regex: normalizedQuery, $options: "i" } },
                { city: { $regex: normalizedQuery, $options: "i" } },
                { neighborhood: { $regex: normalizedQuery, $options: "i" } },
              ],
            })
              .sort({ isFeatured: -1, approvedAt: -1 })
              .limit(18)
              .lean()
          : Promise.resolve([]),
      ]);

      cities = mapId(dbCities) as any;
      places = mapId(dbPlaces) as any;
    } catch {
      if (mode === "any") {
        places = await listDemoCommunityPlaces();
      }
    }
  } else if (mode === "any") {
    places = await listDemoCommunityPlaces();
  }

  const rankedCities = cities
    .map((city) => ({ score: rankCity(normalizedQuery, city), suggestion: buildCitySuggestion(city) }))
    .filter((item) => !normalizedQuery || item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.suggestion);

  if (mode === "city" || !normalizedQuery) {
    return dedupeSuggestions(rankedCities).slice(0, limit);
  }

  const rankedPlaces = filterPlacesForLocation(places, query, undefined, 12);
  const neighborhoodSuggestions = buildNeighborhoodSuggestions(rankedPlaces)
    .map((suggestion) => ({
      score: scoreMatch(normalizedQuery, suggestion.label) + scoreMatch(normalizedQuery, suggestion.subtitle),
      suggestion,
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.suggestion);

  const placeSuggestions = rankedPlaces
    .map((place) => ({
      score: rankPlace(normalizedQuery, place),
      suggestion: buildPlaceSuggestion(place),
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .map((item) => item.suggestion);

  return dedupeSuggestions([...placeSuggestions, ...neighborhoodSuggestions, ...rankedCities]).slice(0, limit);
}
