import Link from "next/link";
import { notFound } from "next/navigation";

import { getPlacePageData } from "@/lib/site-data";
import { buildQueryString, normalizeCostLabel } from "@/lib/utils";
import { LeafletMap } from "@/components/maps/leaflet-map";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { SavePlaceButton } from "@/components/place/save-place-button";
import { PlaceCard } from "@/components/place/place-card";
import { NearbyTravelOptions } from "@/components/travel/nearby-travel-options";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PlacePage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const data = await getPlacePageData(params.id);
  const tab = typeof searchParams?.tab === "string" ? searchParams.tab : "about";

  if (!data) {
    notFound();
  }

  const { place, nearby } = data as any;
  const itineraryHref = `/itinerary/generate?${buildQueryString({
    city: place.title,
    slug: place.citySlug,
    lat: String(place.lat),
    lng: String(place.lng),
    startStep: "2",
  })}`;

  return (
    <div className="shell space-y-8 py-10">
      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {place.images.map((image: string, index: number) => (
            <img alt={`${place.title} ${index + 1}`} className={`h-72 w-full rounded-[28px] object-cover ${index === 0 ? "sm:col-span-2 sm:h-[420px]" : ""}`} key={image} src={image} />
          ))}
        </div>
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="amber">{place.category.replaceAll("_", " ")}</Badge>
              <Badge variant="ivory">Verified</Badge>
              {place.category === "HIDDEN_GEM" ? <Badge variant="amber">Hidden Gem</Badge> : null}
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">
                <Link href={`/city/${place.citySlug}`}>{place.city}</Link>
                {place.neighborhood ? ` / ${place.neighborhood}` : ""}
              </p>
              <h1 className="mt-2 text-5xl">{place.title}</h1>
            </div>
            <p className="text-sm leading-7 text-muted-foreground">{place.description}</p>
            <div className="flex gap-3">
              <SavePlaceButton placeId={place.id} />
              <Link href={itineraryHref}>
                <Button variant="accent">Generate My TripSync Itinerary</Button>
              </Link>
            </div>

            <div className="rounded-[24px] border border-tripsync-forest/10 p-5">
              <div className="flex items-center gap-4">
                <Avatar image={place.submittedBy?.avatarUrl} name={place.submittedBy?.name} />
                <div>
                  <p className="font-semibold text-tripsync-forest">{place.submittedBy?.name || "TripSync Contributor"}</p>
                  <p className="text-sm text-muted-foreground">Verified submitter</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="glass-card flex flex-wrap gap-2 p-2">
        {[
          ["about", "About"],
          ["map", "Map"],
          ["tips", "Tips"],
          ["nearby", "Nearby"],
          ["travel", "✈️ Travel"],
        ].map(([value, label]) => (
          <Link className={`rounded-full px-4 py-2 text-sm font-medium ${tab === value ? "bg-tripsync-forest text-tripsync-ivory" : ""}`} href={`/place/${place.id}?tab=${value}`} key={value}>
            {label}
          </Link>
        ))}
      </div>

      {tab === "about" ? (
        <div className="grid gap-6 lg:grid-cols-[1fr,0.9fr]">
          <Card>
            <CardContent className="space-y-5">
              <h2 className="text-4xl">About this spot</h2>
              <p className="text-base leading-8 text-muted-foreground">{place.description}</p>
              <div className="flex flex-wrap gap-2">
                {place.tags.map((tag: string) => (
                  <span className="travel-pill" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4">
              <h3 className="text-3xl">Quick info</h3>
              <div className="rounded-[24px] bg-tripsync-forest/5 p-4 text-sm">Estimated cost: {normalizeCostLabel(place.costRange)}</div>
              <div className="rounded-[24px] bg-tripsync-forest/5 p-4 text-sm">Opening hours: Community-submitted / verify before you go.</div>
              <div className="rounded-[24px] bg-tripsync-amber/10 p-4 text-sm">{place.submitterTip}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {tab === "map" ? (
        <LeafletMap
          height={620}
          markers={[
            {
              id: place.id,
              title: place.title,
              lat: place.lat,
              lng: place.lng,
              description: place.description,
            },
            ...nearby.map((item: any) => ({
              id: item.id,
              title: item.title,
              lat: item.lat,
              lng: item.lng,
              href: `/place/${item.id}`,
            })),
          ]}
        />
      ) : null}

      {tab === "tips" ? (
        <Card>
          <CardContent className="space-y-5">
            <h2 className="text-4xl">Tips</h2>
            <div className="rounded-[24px] bg-tripsync-amber/10 p-5">{place.submitterTip}</div>
            {(place.tips || []).map((tip: any) => (
              <div className="rounded-[24px] border border-tripsync-forest/10 p-5" key={tip.id}>
                <p className="font-semibold text-tripsync-forest">{tip.authorName}</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{tip.content}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tab === "nearby" ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {nearby.map((item: any) => (
            <PlaceCard
              category={item.category}
              city={item.city}
              description={item.description}
              hiddenGem={item.category === "HIDDEN_GEM"}
              id={item.id}
              image={item.images[0]}
              key={item.id}
              neighborhood={item.neighborhood}
              title={item.title}
            />
          ))}
        </div>
      ) : null}

      {tab === "travel" ? (
        <NearbyTravelOptions city={place.city} lat={place.lat} lng={place.lng} />
      ) : null}
    </div>
  );
}
