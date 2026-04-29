import { getCurrentSession } from "@/lib/auth";
import { getAccountData } from "@/lib/site-data";
import { ACCOUNT_LINKS, ROLE_LABELS } from "@/lib/constants";
import { getDashboardLabelForRole, getDefaultRouteForRole } from "@/lib/permissions";
import { SectionNav } from "@/components/layout/section-nav";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getCurrentSession();
  const data = await getAccountData(session?.user?.id);
  const workspaceHref = getDefaultRouteForRole(data.user?.role);
  const workspaceLabel = getDashboardLabelForRole(data.user?.role);
  const isExplorer = data.user?.role === "USER";

  return (
    <div className="shell space-y-8 py-12">
      <SectionNav links={ACCOUNT_LINKS} />

      <div className="grid gap-6 lg:grid-cols-[1fr,1fr]">
        <Card>
          <CardContent className="space-y-5 pt-6">
            <div className="flex items-center gap-4">
              <Avatar image={data.user?.avatarUrl} name={data.user?.name} className="h-16 w-16 text-lg" />
              <div>
                <h1 className="text-4xl">{data.user?.name}</h1>
                <p className="text-sm text-muted-foreground">{data.user?.email}</p>
              </div>
              <Badge variant="amber">{ROLE_LABELS[data.user?.role || "USER"]}</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] bg-tripsync-forest/5 p-4">
                <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Member since</p>
                <p className="mt-2 text-xl font-semibold text-tripsync-forest">
                  {new Date(data.user?.createdAt || Date.now()).toLocaleDateString()}
                </p>
              </div>
              <div className="rounded-[24px] bg-tripsync-amber/10 p-4">
                <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Contributor score</p>
                <p className="mt-2 text-xl font-semibold text-tripsync-forest">{data.user?.contributorScore || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="grid gap-4 pt-6 sm:grid-cols-2">
            {[
              ["Places submitted", data.submitted],
              ["Approved", data.approved],
              ["Pending", data.pending],
              ["Rejected", data.rejected],
            ].map(([label, value]) => (
              <div className="rounded-[24px] border border-tripsync-forest/10 p-4" key={label}>
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl">{value}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <h2 className="text-4xl">Recent activity</h2>
          <div className="space-y-3">
            {[
              "Saved a viewpoint for Barcelona",
              "Generated a 3-day Tokyo itinerary",
              "Submitted a hidden gem for review",
            ].map((item) => (
              <div className="rounded-[24px] border border-tripsync-forest/10 p-4 text-sm text-muted-foreground" key={item}>
                {item}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <div className="space-y-1">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Role workspace</p>
            <h2 className="text-3xl">{workspaceLabel}</h2>
            <p className="text-sm text-muted-foreground">
              {isExplorer
                ? "Use your explorer account to save places, generate itineraries, and track submissions."
                : "Your moderation tools and queue access live in a separate role workspace."}
            </p>
          </div>
          <Link href={workspaceHref}>
            <Button variant="accent">{isExplorer ? "Open Explorer Hub" : `Open ${workspaceLabel}`}</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
