"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import type { LocationSuggestion } from "@/lib/location-types";
import { Button } from "@/components/ui/button";
import { LocationAutocomplete } from "@/components/shared/location-autocomplete";

type ExploreFiltersFormProps = {
  activeFilters: {
    category?: string;
    city?: string;
    costRange?: string;
    hidden: boolean;
    query: string;
    tags: string[];
  };
  availableTags: string[];
  cities: Array<{ name: string; slug: string }>;
  costOptions: string[];
  focusLabel?: string;
  focusLat?: number | null;
  focusLng?: number | null;
  view: string;
};

export function ExploreFiltersForm({
  activeFilters,
  availableTags,
  cities,
  costOptions,
  focusLabel,
  focusLat: initialFocusLat,
  focusLng: initialFocusLng,
  view,
}: ExploreFiltersFormProps) {
  const router = useRouter();
  const initialQuery = focusLabel || activeFilters.query || cities.find((city) => city.slug === activeFilters.city)?.name || "";
  const [query, setQuery] = useState(initialQuery);
  const [citySlug, setCitySlug] = useState(activeFilters.city || "");
  const [focusLat, setFocusLat] = useState<number | null>(initialFocusLat ?? null);
  const [focusLng, setFocusLng] = useState<number | null>(initialFocusLng ?? null);

  function findKnownCitySlug(value: string) {
    const normalized = value.trim().toLowerCase();

    if (!normalized) {
      return "";
    }

    const match = cities.find(
      (city) => city.slug === normalized || city.name.toLowerCase() === normalized,
    );

    return match?.slug || "";
  }

  function handleSuggestionSelect(suggestion: LocationSuggestion | null) {
    setCitySlug(suggestion?.citySlug || findKnownCitySlug(suggestion?.value || ""));
    setFocusLat(suggestion?.lat ?? null);
    setFocusLng(suggestion?.lng ?? null);
  }

  return (
    <form
      className="space-y-4"
      method="GET"
      onSubmit={(event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const selectedCategory = String(formData.get("category") || "").trim();
        const selectedCostRange = String(formData.get("costRange") || "").trim();
        const selectedTags = formData.getAll("tags").map(String).filter(Boolean);
        const hiddenOnly = formData.get("hidden") === "true";
        const selectedCitySlug = citySlug || findKnownCitySlug(query);
        const hasFocusCoords = focusLat != null && focusLng != null;
        const params = new URLSearchParams();
        const trimmedQuery = query.trim();
        const queryMatchesKnownCity = Boolean(selectedCitySlug) &&
          cities.some((city) => city.slug === selectedCitySlug && city.name.toLowerCase() === trimmedQuery.toLowerCase());
        const shouldSendQuery = Boolean(trimmedQuery) && !hasFocusCoords && !queryMatchesKnownCity;

        if (shouldSendQuery) {
          params.set("q", trimmedQuery);
        }

        if (selectedCitySlug) {
          params.set("city", selectedCitySlug);
        }

        if (hasFocusCoords) {
          params.set("focusLat", String(focusLat));
          params.set("focusLng", String(focusLng));
          params.set("focusLabel", trimmedQuery);
        }

        params.set("view", view);

        if (selectedCategory) {
          params.set("category", selectedCategory);
        }

        if (selectedCostRange) {
          params.set("costRange", selectedCostRange);
        }

        if (hiddenOnly) {
          params.set("hidden", "true");
        }

        selectedTags.forEach((tag) => params.append("tags", tag));

        router.push(`/explore?${params.toString()}`);
      }}
    >
      <LocationAutocomplete
        mode="any"
        name="q"
        onSuggestionSelect={handleSuggestionSelect}
        onValueChange={(value) => {
          setQuery(value);
          setCitySlug(findKnownCitySlug(value));
          setFocusLat(null);
          setFocusLng(null);
        }}
        placeholder="Search city, neighborhood, or place"
        value={query}
      />

      <select className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm" defaultValue={activeFilters.category || ""} name="category">
        <option value="">All categories</option>
        <option value="HIDDEN_GEM">Hidden Gems</option>
        <option value="LOCAL_FOOD">Local Food & Drink</option>
        <option value="STREET_ART">Street Art & Culture</option>
        <option value="NATURE">Nature & Outdoors</option>
        <option value="VIEWPOINT">Viewpoint</option>
        <option value="ARCHITECTURE">Architecture</option>
        <option value="EXPERIENCE">Experience</option>
        <option value="NIGHTLIFE">Nightlife</option>
      </select>

      <select
        className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm"
        defaultValue={activeFilters.costRange || ""}
        name="costRange"
      >
        <option value="">All budgets</option>
        {costOptions.map((cost) => (
          <option key={cost} value={cost}>
            {cost}
          </option>
        ))}
      </select>

      <div className="space-y-3 rounded-[24px] border border-tripsync-forest/10 bg-tripsync-forest/5 p-4">
        <p className="text-sm font-medium text-tripsync-forest">Tags</p>
        <div className="flex flex-wrap gap-2">
          {availableTags.map((tag) => (
            <label className="inline-flex items-center gap-2 rounded-full border border-tripsync-forest/10 bg-white px-3 py-2 text-xs" key={tag}>
              <input defaultChecked={activeFilters.tags.includes(tag)} name="tags" type="checkbox" value={tag} />
              {tag}
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-muted-foreground">
        <input defaultChecked={activeFilters.hidden} name="hidden" type="checkbox" value="true" />
        Hidden gems only
      </label>

      <Button className="w-full" type="submit" variant="accent">
        Apply filters
      </Button>
    </form>
  );
}
