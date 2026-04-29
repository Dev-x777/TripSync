"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { cityCatalog } from "@/lib/city-catalog";
import type { LocationSuggestion } from "@/lib/location-types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LocationAutocomplete } from "@/components/shared/location-autocomplete";

export function HomeSearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [citySlug, setCitySlug] = useState("");

  function findKnownCitySlug(value: string) {
    const normalized = value.trim().toLowerCase();

    if (!normalized) {
      return "";
    }

    const match = cityCatalog.find(
      (city) => city.slug === normalized || city.name.toLowerCase() === normalized,
    );

    return match?.slug || "";
  }

  function handleSuggestionSelect(suggestion: LocationSuggestion | null) {
    setCitySlug(suggestion?.citySlug || findKnownCitySlug(suggestion?.value || ""));
  }

  return (
    <Card className="max-w-3xl bg-white/92">
      <CardContent className="p-4">
        <form
          action="/explore"
          className="grid gap-4 md:grid-cols-[1fr,auto]"
          onSubmit={(event) => {
            event.preventDefault();

            const selectedCitySlug = citySlug || findKnownCitySlug(query);
            if (selectedCitySlug && query.trim().length >= 2) {
              router.push(`/city/${selectedCitySlug}`);
              return;
            }

            const params = new URLSearchParams();
            const trimmedQuery = query.trim();
            if (trimmedQuery) {
              params.set("q", trimmedQuery);
            }
            if (selectedCitySlug) {
              params.set("city", selectedCitySlug);
            }

            router.push(`/explore?${params.toString()}`);
          }}
        >
          <LocationAutocomplete
            className="w-full"
            inputClassName="h-14 rounded-full border-tripsync-forest/10 bg-tripsync-ivory px-5 text-sm text-tripsync-forest"
            mode="any"
            name="q"
            onSuggestionSelect={handleSuggestionSelect}
            onValueChange={(value) => {
              setQuery(value);
              setCitySlug(findKnownCitySlug(value));
            }}
            placeholder="Search any city, neighborhood, or place"
            value={query}
          />
          {citySlug ? <input name="city" type="hidden" value={citySlug} /> : null}
          <Button className="h-14 w-full md:w-auto" type="submit" variant="accent">
            Explore cities
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
