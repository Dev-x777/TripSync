import { removeSavedPlaceAction } from "@/app/actions";
import { getCurrentSession } from "@/lib/auth";
import { getAccountData } from "@/lib/site-data";
import { ACCOUNT_LINKS } from "@/lib/constants";
import { SectionNav } from "@/components/layout/section-nav";
import { PlaceCard } from "@/components/place/place-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AccountSavedPage() {
  const session = await getCurrentSession();
  const data = await getAccountData(session?.user?.id);

  if (!data.saved.length) {
    return (
      <div className="shell space-y-8 py-12">
        <SectionNav links={ACCOUNT_LINKS} />
        <EmptyState
          title="No saved places yet"
          description="Start exploring and save places you want to visit. Saved places appear here for quick access."
          href="/explore"
          cta="Explore places"
        />
      </div>
    );
  }

  return (
    <div className="shell space-y-8 py-12">
      <SectionNav links={ACCOUNT_LINKS} />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {data.saved.map((place: any) => (
          <div className="space-y-3" key={place.id}>
            <PlaceCard
              category={place.category}
              city={place.city}
              description={place.description}
              hiddenGem={place.category === "HIDDEN_GEM"}
              id={place.id}
              image={place.images[0]}
              neighborhood={place.neighborhood}
              title={place.title}
            />
            <form action={removeSavedPlaceAction}>
              <input name="placeId" type="hidden" value={place.id} />
              <Button variant="ghost">Remove</Button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
