import Link from "next/link";
import { notFound } from "next/navigation";

import { getCityPageData } from "@/lib/site-data";
import { buildQueryString } from "@/lib/utils";
import { PlaceCard } from "@/components/place/place-card";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { NearbyTravelOptions } from "@/components/travel/nearby-travel-options";

export const dynamic = "force-dynamic";

export default async function CityPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const data = await getCityPageData(params.slug);
  const tab = typeof searchParams?.tab === "string" ? searchParams.tab : "overview";

  if (!data) {
    notFound();
  }

  const { city, contributors } = data;
  const itineraryHref = `/itinerary/generate?${buildQueryString({
    city: city.name,
    slug: city.slug,
    lat: String(city.lat),
    lng: String(city.lng),
    startStep: "2",
  })}`;

  return (
    <div className="pb-16">
      <section className="relative overflow-hidden">
        <img alt={city.name} className="h-[60vh] w-full object-cover" src={city.heroImage} />
        <div className="absolute inset-0 bg-gradient-to-t from-tripsync-forest via-tripsync-forest/45 to-transparent" />
        <div className="shell absolute inset-x-0 bottom-0 py-10 text-tripsync-ivory">
          <p className="eyebrow bg-white/15 text-tripsync-ivory">{city.country}</p>
          <div className="mt-5 grid gap-6 lg:grid-cols-[1fr,340px]">
            <div className="space-y-4">
              <h1 className="text-6xl text-tripsync-ivory">{city.name}</h1>
              <p className="max-w-3xl text-lg leading-8 text-tripsync-ivory/80">{city.summary}</p>
              <div className="flex flex-wrap gap-3">
                <span className="travel-pill bg-white/10 text-tripsync-ivory">{city.places.length} live places</span>
                <span className="travel-pill bg-white/10 text-tripsync-ivory">{city.itineraries.length} public itineraries</span>
                <span className="travel-pill bg-white/10 text-tripsync-ivory">Best time: {city.bestTimeToVisit}</span>
              </div>
            </div>

            <Card className="bg-white/92">
              <CardContent className="space-y-4">
                <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">TripSync CTA</p>
                <h3 className="text-3xl">Generate my itinerary</h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  Build a day-by-day city route that mixes iconic anchors with the hidden places locals already verified.
                </p>
                <Link href={itineraryHref}>
                  <Button className="w-full" variant="accent">
                    Generate My TripSync Itinerary
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <div className="shell space-y-8 py-10">
        <div className="glass-card flex flex-wrap gap-2 p-2">
          {[
            ["overview", "Overview"],
            ["places", "Places"],
            ["itineraries", "Itineraries"],
            ["contributors", "Contributors"],
            ["travel", "✈️ Travel"],
          ].map(([value, label]) => (
            <Link className={`rounded-full px-4 py-2 text-sm font-medium ${tab === value ? "bg-tripsync-forest text-tripsync-ivory" : ""}`} href={`/city/${city.slug}?tab=${value}`} key={value}>
              {label}
            </Link>
          ))}
        </div>

        {tab === "overview" ? (
          <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
            <Card>
              <CardContent className="space-y-6">
                <h2 className="text-4xl">About {city.name}</h2>
                <p className="text-base leading-8 text-muted-foreground">{city.summary}</p>
                <div className="space-y-3">
                  <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Local tips</p>
                  {city.localTips.map((tip: string) => (
                    <div className="rounded-[24px] bg-tripsync-forest/5 p-4 text-sm leading-7" key={tip}>
                      {tip}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-4">
                <h3 className="text-3xl">Best time to visit</h3>
                <p className="text-sm leading-7 text-muted-foreground">{city.bestTimeToVisit}</p>
                <div className="rounded-[24px] bg-tripsync-amber/10 p-5">
                  <p className="text-sm uppercase tracking-[0.2em] text-amber-900">TripSync note</p>
                  <p className="mt-2 text-sm leading-7 text-amber-950">
                    The strongest city days start with one anchor and leave room for a neighborhood detour.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {tab === "places" ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {city.places.map((place: any) => (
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
        ) : null}

        {tab === "itineraries" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {city.itineraries.length ? (
              city.itineraries.map((itinerary: any) => (
                <Card key={itinerary.id}>
                  <CardContent className="space-y-4">
                    <Badge variant="amber">{itinerary.days} days</Badge>
                    <h3 className="text-3xl">{city.name} itinerary</h3>
                    <p className="text-sm leading-7 text-muted-foreground">
                      Interests: {(itinerary.interests || []).join(", ")} · Budget: {itinerary.budget} · Pace: {itinerary.pace}
                    </p>
                    <Link href={`/itinerary/${itinerary.shareToken}`}>
                      <Button variant="accent">Open itinerary</Button>
                    </Link>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="space-y-4">
                  <h3 className="text-3xl">Fresh slate</h3>
                  <p className="text-sm leading-7 text-muted-foreground">No public itineraries are live for this city yet. Be the first to generate one.</p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : null}

        {tab === "contributors" ? (
          <Card>
            <CardContent className="space-y-5">
              <h2 className="text-4xl">Top contributors</h2>
              <div className="space-y-4">
                {contributors.map((contributor: any, index: number) => (
                  <div className="flex items-center justify-between rounded-[24px] border border-tripsync-forest/10 p-4" key={contributor.id}>
                    <div className="flex items-center gap-4">
                      <Avatar name={contributor.name} />
                      <div>
                        <p className="font-semibold text-tripsync-forest">
                          #{index + 1} {contributor.name}
                        </p>
                        <p className="text-sm text-muted-foreground">{contributor.email}</p>
                      </div>
                    </div>
                    <Badge variant="ivory">{contributor.contributorScore} pts</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {tab === "travel" ? (
          <NearbyTravelOptions
            city={city.name}
            lat={city.lat}
            lng={city.lng}
          />
        ) : null}
      </div>
    </div>
  );
}
