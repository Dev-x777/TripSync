import { getReviewQueues } from "@/lib/site-data";

import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const { allPlaces, users } = await getReviewQueues();

  return (
    <div className="shell space-y-8 py-12">

      <AnalyticsCharts
        categories={[
          { name: "Hidden Gem", value: allPlaces.filter((place: any) => place.category === "HIDDEN_GEM").length },
          { name: "Local Food", value: allPlaces.filter((place: any) => place.category === "LOCAL_FOOD").length },
          { name: "Street Art", value: allPlaces.filter((place: any) => place.category === "STREET_ART").length },
          { name: "Nature", value: allPlaces.filter((place: any) => place.category === "NATURE").length },
        ]}
        cities={["Tokyo", "Barcelona", "Marrakech"].map((city) => ({
          city,
          count: allPlaces.filter((place: any) => place.city === city).length,
        }))}
        submissions={[
          { label: "Week 1", submissions: 12, approvals: 7 },
          { label: "Week 2", submissions: 17, approvals: 10 },
          { label: "Week 3", submissions: 22, approvals: 14 },
          { label: "Week 4", submissions: 19, approvals: 16 },
        ]}
      />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <h2 className="text-4xl">Top contributors</h2>
          <div className="space-y-3">
            {users.slice(0, 5).map((user: any) => (
              <div className="flex items-center justify-between rounded-[24px] border border-tripsync-forest/10 p-4" key={user.id}>
                <span>{user.name}</span>
                <span className="text-sm text-muted-foreground">{user.contributorScore} pts</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
