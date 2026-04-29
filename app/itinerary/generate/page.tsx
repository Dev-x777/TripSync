import { getExploreData } from "@/lib/site-data";
import { ItineraryWizard } from "@/components/itinerary/itinerary-wizard";
import { SectionHeading } from "@/components/shared/section-heading";

export const dynamic = "force-dynamic";

export default async function GenerateItineraryPage({
  searchParams,
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const { cities } = await getExploreData({});
  const initialCity = typeof searchParams?.city === "string" ? searchParams.city : "";
  const initialCitySlug = typeof searchParams?.slug === "string" ? searchParams.slug : "";
  const initialLat = typeof searchParams?.lat === "string" ? Number(searchParams.lat) : null;
  const initialLng = typeof searchParams?.lng === "string" ? Number(searchParams.lng) : null;
  const requestedStep = typeof searchParams?.startStep === "string" ? Number(searchParams.startStep) : 1;
  const startStep = Number.isFinite(requestedStep) ? requestedStep : 1;

  return (
    <div className="shell space-y-8 py-12">
      <SectionHeading
        eyebrow="AI itinerary"
        title="Generate your TripSync route"
        description="Tell TripSync where you’re going, how long you have, and what kind of day you want. The generator will blend iconic anchors with community-hidden gems."
      />
      <ItineraryWizard
        cities={cities.map((city: any) => ({ name: city.name, slug: city.slug }))}
        initialLocation={{
          city: initialCity,
          citySlug: initialCitySlug,
          cityLat: Number.isFinite(initialLat) ? initialLat : null,
          cityLng: Number.isFinite(initialLng) ? initialLng : null,
          startStep,
        }}
      />
    </div>
  );
}
