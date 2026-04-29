import Link from "next/link";

import { getReviewQueues } from "@/lib/site-data";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminPlacesPage() {
  const { allPlaces } = await getReviewQueues();

  return (
    <div className="shell space-y-8 py-12">

      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary">Approve selected</Button>
            <Button variant="secondary">Reject selected</Button>
            <Button variant="ghost">Delete selected</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-tripsync-forest/10 text-muted-foreground">
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Submitter</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {allPlaces.map((place: any) => (
                  <tr className="border-b border-tripsync-forest/10" key={place.id}>
                    <td className="py-4 pr-4">{place.title}</td>
                    <td className="py-4 pr-4">{place.city}</td>
                    <td className="py-4 pr-4">{place.category}</td>
                    <td className="py-4 pr-4">{place.status}</td>
                    <td className="py-4 pr-4">{place.submittedBy?.name || "TripSync member"}</td>
                    <td className="py-4 pr-4">
                      <div className="flex gap-2">
                        <Link href={`/place/${place.id}`}>
                          <Button variant="ghost">View</Button>
                        </Link>
                        <Link href={`/admin/pipeline`}>
                          <Button variant="secondary">Change status</Button>
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
