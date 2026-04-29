import { getReviewQueues } from "@/lib/site-data";

import { KanbanBoard } from "@/components/admin/kanban-board";

export const dynamic = "force-dynamic";

export default async function AdminPipelinePage() {
  const { adminReview, allPlaces } = await getReviewQueues();

  return (
    <div className="shell space-y-8 py-12">
      <div>
        <h1 className="text-3xl font-semibold text-tripsync-forest">Workflow Pipeline</h1>
        <p className="text-sm text-muted-foreground mt-1">Drag and drop submitted places and itineraries through the moderation stages.</p>
      </div>

      <KanbanBoard
        columns={[
          {
            id: "pending",
            title: "Pending",
            cards: [
              ...adminReview
                .filter((place: any) => place.status === "PENDING")
                .map((place: any) => ({ id: place.id, title: place.title, city: place.city, image: place.images[0], daysInStage: 2, href: `/place/${place.id}` })),
              { id: "itin-demo-1", title: "3-Day Tokyo Itinerary", city: "Tokyo", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80", daysInStage: 1, href: "/admin/itineraries" },
            ],
          },
          {
            id: "admin",
            title: "Admin Review",
            cards: [
              ...adminReview
                .filter((place: any) => place.status === "ADMIN_REVIEW")
                .map((place: any) => ({ id: place.id, title: place.title, city: place.city, image: place.images[0], daysInStage: 1, href: `/place/${place.id}` })),
              { id: "itin-demo-2", title: "5-Day Kyoto Explore", city: "Kyoto", image: "https://images.unsplash.com/photo-1493976040375-301fac7aab36?auto=format&fit=crop&w=800&q=80", daysInStage: 3, href: "/admin/itineraries" },
            ],
          },
          {
            id: "live",
            title: "Live",
            cards: [
              ...allPlaces
                .filter((place: any) => place.status === "LIVE")
                .map((place: any) => ({ id: place.id, title: place.title, city: place.city, image: place.images[0], daysInStage: 0, href: `/place/${place.id}` })),
              { id: "itin-demo-3", title: "2-Day Paris Romance", city: "Paris", image: "https://images.unsplash.com/photo-1502602881462-f22f281bd3e0?auto=format&fit=crop&w=800&q=80", daysInStage: 0, href: "/admin/itineraries" },
            ],
          },
        ]}
      />
    </div>
  );
}
