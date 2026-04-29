import { SectionHeading } from "@/components/shared/section-heading";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="shell space-y-12 py-12">
      <SectionHeading
        eyebrow="About TripSync"
        title="A premium travel editorial layer for real-city discovery"
        description="TripSync was built to close the gap between algorithmic travel lists and the kind of grounded, lived-in city guidance you usually only get from friends."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-4xl">Our mission</h2>
            <p className="text-sm leading-7 text-muted-foreground">
              We want city exploration to feel intelligent, local, and personal. TripSync combines AI itinerary generation with a human verification pipeline so the best recommendations are grounded in reality.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <h2 className="text-4xl">Verification pipeline</h2>
            <div className="grid gap-3 text-sm text-muted-foreground">
              <div className="rounded-[24px] border border-tripsync-forest/10 p-4">1. Community reviewers check legitimacy and clarity.</div>
              <div className="rounded-[24px] border border-tripsync-forest/10 p-4">2. Editors refine copy, tags, and category quality.</div>
              <div className="rounded-[24px] border border-tripsync-forest/10 p-4">3. Admin signs off for the live TripSync map.</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {["Field research team", "Editorial QA", "Contributor community"].map((title) => (
          <Card key={title}>
            <CardContent className="space-y-3">
              <h3 className="text-3xl">{title}</h3>
              <p className="text-sm leading-7 text-muted-foreground">
                TripSync is designed like a travel magazine and operated like a living community wiki, with quality gates that keep discovery useful.
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
