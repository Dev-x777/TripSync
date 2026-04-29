import { getCurrentSession } from "@/lib/auth";
import { getAccountData, deriveStatusPipeline } from "@/lib/site-data";
import { ACCOUNT_LINKS } from "@/lib/constants";
import { SectionNav } from "@/components/layout/section-nav";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AccountSubmissionsPage() {
  const session = await getCurrentSession();
  const data = await getAccountData(session?.user?.id);

  if (!data.submissions.length) {
    return (
      <div className="shell space-y-8 py-12">
        <SectionNav links={ACCOUNT_LINKS} />
        <EmptyState
          title="No submissions yet"
          description="Submit hidden gems you discover on your travels. All submissions go through our three-stage review pipeline."
          href="/submit"
          cta="Submit a place"
        />
      </div>
    );
  }

  return (
    <div className="shell space-y-8 py-12">
      <SectionNav links={ACCOUNT_LINKS} />
      <Card>
        <CardContent className="space-y-6 pt-6">
          <h1 className="text-4xl">Submission pipeline</h1>
          <div className="space-y-5">
            {data.submissions.map((submission: any) => (
              <div className="rounded-[28px] border border-tripsync-forest/10 p-5" key={submission.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl">{submission.title}</h2>
                    <p className="text-sm text-muted-foreground">
                      {submission.city} · {new Date(submission.createdAt || Date.now()).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-tripsync-forest">{submission.status}</p>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-5">
                  {deriveStatusPipeline(submission.status).map((step) => (
                    <div className={`rounded-full px-4 py-3 text-center text-xs font-semibold ${step.current ? "bg-tripsync-amber/20 text-amber-900" : step.active ? "bg-tripsync-forest text-tripsync-ivory" : "bg-tripsync-forest/5 text-muted-foreground"}`} key={step.label}>
                      {step.label}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
