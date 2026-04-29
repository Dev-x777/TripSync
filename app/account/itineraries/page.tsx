import { deleteItineraryAction } from "@/app/actions";
import { getCurrentSession } from "@/lib/auth";
import { getAccountData } from "@/lib/site-data";
import { ACCOUNT_LINKS } from "@/lib/constants";
import { SectionNav } from "@/components/layout/section-nav";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AccountItinerariesPage() {
  const session = await getCurrentSession();
  const data = await getAccountData(session?.user?.id);

  if (!data.itineraries.length) {
    return (
      <div className="shell space-y-8 py-12">
        <SectionNav links={ACCOUNT_LINKS} />
        <EmptyState
          title="No itineraries yet"
          description="Generate your first AI-powered itinerary and it will appear here. Share it with friends or keep it for yourself."
          href="/itinerary/generate"
          cta="Generate itinerary"
        />
      </div>
    );
  }

  return (
    <div className="shell space-y-8 py-12">
      <SectionNav links={ACCOUNT_LINKS} />
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {data.itineraries.map((itinerary: any) => (
          <Card key={itinerary.id}>
            <CardContent className="space-y-4 pt-6">
              <div className="rounded-[24px] bg-hero-grid p-6 text-tripsync-ivory">
                <p className="text-sm uppercase tracking-[0.22em] text-tripsync-ivory/70">{itinerary.days} days</p>
                <h2 className="mt-2 text-4xl text-tripsync-ivory">{itinerary.city}</h2>
              </div>
              <p className="text-sm text-muted-foreground">{new Date(itinerary.createdAt).toLocaleDateString()}</p>
              <div className="flex gap-3">
                <Link href={`/itinerary/${itinerary.shareToken}`}>
                  <Button variant="accent">Share</Button>
                </Link>
                <form action={deleteItineraryAction}>
                  <input name="itineraryId" type="hidden" value={itinerary.id} />
                  <Button variant="ghost">Delete</Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
