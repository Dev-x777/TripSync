import { COST_OPTIONS } from "@/lib/constants";
import { getExploreData } from "@/lib/site-data";
import { buildQueryString } from "@/lib/utils";
import { ExploreFiltersForm } from "@/components/explore/explore-filters-form";
import { PlaceCard } from "@/components/place/place-card";
import { LeafletMap } from "@/components/maps/leaflet-map";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import Link from "next/link";

export const dynamic = "force-dynamic";

function distKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const params = searchParams || {};
  const view = typeof params.view === "string" ? params.view : "map";
  const { places, cities, availableTags, activeFilters } = await getExploreData(params);
  const focusLat = typeof params.focusLat === "string" ? Number(params.focusLat) : null;
  const focusLng = typeof params.focusLng === "string" ? Number(params.focusLng) : null;
  const focusLabel = typeof params.focusLabel === "string" ? params.focusLabel : "";
  const hasFocus = Number.isFinite(focusLat) && Number.isFinite(focusLng);
  const activeCityLabel = activeFilters.city
    ? cities.find((city: any) => city.slug === activeFilters.city)?.name || activeFilters.city
    : "";

  const rankedPlaces = hasFocus
    ? [...places].sort(
        (left: any, right: any) =>
          distKm(focusLat as number, focusLng as number, left.lat, left.lng) -
          distKm(focusLat as number, focusLng as number, right.lat, right.lng),
      )
    : places;

  const mapPlaces = hasFocus ? rankedPlaces.slice(0, 12) : rankedPlaces;

  const markers = [
    ...(hasFocus
      ? [
          {
            id: "focus-marker",
            title: focusLabel || "Search focus",
            lat: focusLat as number,
            lng: focusLng as number,
            description: "Map focus for your Explore search",
          },
        ]
      : []),
    ...mapPlaces.map((place: any) => ({
      id: place.id,
      title: place.title,
      lat: place.lat,
      lng: place.lng,
      href: `/place/${place.id}`,
      description: place.description,
    })),
  ];

  const nextParams = { ...params };
  delete nextParams.mode;

  const mapHref = `/explore?${buildQueryString({ ...nextParams, view: "map" })}`;
  const gridHref = `/explore?${buildQueryString({ ...nextParams, view: "grid" })}`;

  return (
    <div className="shell space-y-8 py-12">
      <SectionHeading
        description="Search any city, neighborhood, landmark, or local spot and explore nearby places on one map."
        eyebrow="Explore"
        title="Find any place in the world"
      />

      <div className="grid gap-6 xl:grid-cols-[320px,1fr]">
        <Card className="h-fit xl:sticky xl:top-24">
          <CardContent className="space-y-5 pt-6">
            <ExploreFiltersForm
              activeFilters={activeFilters}
              availableTags={availableTags}
              cities={cities.map((city: any) => ({ name: city.name, slug: city.slug }))}
              costOptions={COST_OPTIONS}
              focusLabel={focusLabel}
              focusLat={hasFocus ? (focusLat as number) : null}
              focusLng={hasFocus ? (focusLng as number) : null}
              view={view}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <div className="glass-card flex items-center justify-between p-3">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">
                {hasFocus ? `${mapPlaces.length} nearby places shown for this search` : `${rankedPlaces.length} places match this view`}
              </p>
              <div className="flex flex-wrap gap-2">
                {focusLabel ? <span className="travel-pill">Near: {focusLabel}</span> : null}
                {activeCityLabel ? <span className="travel-pill">City: {activeCityLabel}</span> : null}
                {activeFilters.category ? <span className="travel-pill">Category: {activeFilters.category}</span> : null}
                {activeFilters.costRange ? <span className="travel-pill">{activeFilters.costRange}</span> : null}
                {activeFilters.tags.map((tag: string) => (
                  <span className="travel-pill" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Link href={mapHref}>
                <Button variant={view === "map" ? "accent" : "secondary"}>Map view</Button>
              </Link>
              <Link href={gridHref}>
                <Button variant={view === "grid" ? "accent" : "secondary"}>Grid view</Button>
              </Link>
            </div>
          </div>

          {view === "map" ? (
            <LeafletMap height={720} markers={markers} useClusters />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {rankedPlaces.map((place: any) => (
                <PlaceCard
                  category={place.category}
                  city={place.city}
                  description={place.description}
                  hiddenGem={place.category === "HIDDEN_GEM"}
                  id={place.id}
                  image={place.images[0]}
                  key={place.id}
                  neighborhood={place.neighborhood}
                  title={place.title}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
