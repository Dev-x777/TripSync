import { getExploreData } from "@/lib/site-data";
import { SectionHeading } from "@/components/shared/section-heading";
import { SubmitPlaceForm } from "@/components/forms/submit-place-form";

export const dynamic = "force-dynamic";

export default async function SubmitPage() {
  const { cities } = await getExploreData({});

  return (
    <div className="shell space-y-8 py-12">
      <SectionHeading
        eyebrow="Submit a place"
        title="Add a real-city recommendation to TripSync"
        description="All submissions go through a three-stage review pipeline before they appear live on TripSync."
      />
      <SubmitPlaceForm cities={cities.map((city: any) => ({ name: city.name, slug: city.slug }))} />
    </div>
  );
}
