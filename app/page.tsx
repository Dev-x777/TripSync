import Link from "next/link";
import { ArrowRight, Compass, MapPinned, Sparkles } from "lucide-react";

import { getHomepageData } from "@/lib/site-data";
import { HomeSearchForm } from "@/components/home/home-search-form";
import { PageTransition } from "@/components/shared/page-transition";
import { SectionHeading } from "@/components/shared/section-heading";
import { PlaceCard } from "@/components/place/place-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { featuredCities, trendingPlaces, stats } = await getHomepageData();

  return (
    <PageTransition>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            alt="City skyline"
            className="h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=1800&q=80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-tripsync-forest/90 via-tripsync-forest/70 to-transparent" />
        </div>

        <div className="shell relative flex min-h-[88vh] flex-col justify-center py-24">
          <div className="max-w-4xl space-y-8 text-tripsync-ivory">
            <Badge className="bg-white/15 text-tripsync-ivory backdrop-blur" variant="ivory">
              Premium city intelligence x local proof
            </Badge>
            <div className="space-y-5">
              <h1 className="font-display text-6xl text-tripsync-ivory sm:text-7xl lg:text-[5.7rem]">
                Sync Your Journey. Discover the Real City.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-tripsync-ivory/80">
                TripSync helps you explore cities through AI-generated itineraries layered with community-verified hidden gems, local spots, and off-the-beaten-path experiences.
              </p>
            </div>

            <HomeSearchForm />

            <div className="flex flex-wrap gap-3">
              {stats.map((stat: string) => (
                <span className="travel-pill bg-white/10 text-tripsync-ivory" key={stat}>
                  {stat}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="shell space-y-16 py-20">
        <SectionHeading
          eyebrow="How TripSync works"
          title="A smarter city workflow from curiosity to confidence"
          description="Every TripSync plan blends AI curation with a human-verified layer, so you get both inspiration and signal."
        />
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            {
              icon: Compass,
              title: "Search your city",
              description: "Start with a city and scan the places real locals and contributors keep defending.",
            },
            {
              icon: Sparkles,
              title: "AI builds the rhythm",
              description: "TripSync shapes a day-by-day route based on interests, budget, and your preferred pace.",
            },
            {
              icon: MapPinned,
              title: "Explore local proof",
              description: "Community reviewers and editors help push the best hidden gems into the live map.",
            },
          ].map((item) => (
            <Card key={item.title}>
              <CardContent className="space-y-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-tripsync-forest/10 text-tripsync-forest">
                  <item.icon className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl">{item.title}</h3>
                  <p className="text-sm leading-7 text-muted-foreground">{item.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="shell space-y-10 py-10">
        <SectionHeading
          eyebrow="Featured cities"
          title="Start with a city that already feels alive"
          description="TripSync launches with editorial-ready city hubs seeded for discovery and itinerary generation."
        />
        <div className="flex gap-5 overflow-x-auto pb-4">
          {featuredCities.map((city: any) => (
            <Link className="min-w-[320px]" href={`/city/${city.slug}`} key={city.slug}>
              <Card className="overflow-hidden p-0">
                <img alt={city.name} className="h-72 w-full object-cover" src={city.cardImage} />
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-3xl">{city.name}</h3>
                      <p className="text-sm text-muted-foreground">{city.country}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-tripsync-amber" />
                  </div>
                  <p className="line-clamp-3 text-sm leading-7 text-muted-foreground">{city.summary}</p>
                  <span className="travel-pill">{city._count?.places ?? 0} live places</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell space-y-10 py-20">
        <SectionHeading
          eyebrow="Trending hidden gems"
          title="Community-verified places with local texture"
          description="The places below are a mix of atmospheric side streets, design-forward cafés, quiet viewpoints, and neighborhood rituals."
        />
        <div className="columns-1 gap-6 md:columns-2 xl:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
          {trendingPlaces.map((place: any) => (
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
      </section>

      <section className="bg-tripsync-forest py-10 text-tripsync-ivory">
        <div className="shell flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-tripsync-ivory/70">Community momentum</p>
            <h2 className="mt-2 text-4xl text-tripsync-ivory">12,400 places verified · 340 cities · 89,000 itineraries generated</h2>
          </div>
          <Link href="/register">
            <Button variant="accent">Join the community</Button>
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
