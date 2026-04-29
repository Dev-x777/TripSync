import Link from "next/link";

import { hasConfiguredDatabase } from "@/lib/database-config";
import dbConnect from "@/lib/mongoose";
import Itinerary from "@/models/Itinerary";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

const hasDatabaseConfig = hasConfiguredDatabase();

const demoItineraries = [
  {
    id: "demo-tokyo",
    city: "Tokyo",
    shareToken: "tokyo-demo",
    days: 3,
    budget: "Mid-range",
    pace: "Balanced",
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-barcelona",
    city: "Barcelona",
    shareToken: "barcelona-demo",
    days: 5,
    budget: "Luxury",
    pace: "Relaxed",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
  {
    id: "demo-marrakech",
    city: "Marrakech",
    shareToken: "marrakech-demo",
    days: 2,
    budget: "Backpacker",
    pace: "Power Tourist",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
  },
];

async function getRecentItineraries() {
  if (!hasDatabaseConfig) {
    return demoItineraries;
  }

  try {
    await dbConnect();
    const items = await Itinerary.find()
      .sort({ createdAt: -1 })
      .limit(12)
      .lean();

    return items.map((item: any) => ({
      id: item._id.toString(),
      city: item.city,
      shareToken: item.shareToken,
      days: item.days,
      budget: item.budget,
      pace: item.pace,
      createdAt: item.createdAt,
    }));
  } catch (error) {
    console.warn("Falling back to demo itineraries for admin review.", error);
    return demoItineraries;
  }
}

export default async function AdminItinerariesPage() {
  const itineraries = await getRecentItineraries();

  return (
    <div className="shell space-y-8 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-tripsync-forest">Itinerary Review</h1>
        <p className="text-sm text-muted-foreground">
          A lightweight admin view for recently generated itineraries so the dashboard links land on a real page.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {itineraries.map((itinerary) => (
          <Card key={itinerary.id}>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {itinerary.city}
                </p>
                <h2 className="text-2xl text-tripsync-forest">{itinerary.days}-Day Itinerary</h2>
              </div>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>Budget: {itinerary.budget}</p>
                <p>Pace: {itinerary.pace}</p>
                <p>Created: {new Date(itinerary.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={`/itinerary/${itinerary.shareToken}`}>
                  <Button variant="accent">Open itinerary</Button>
                </Link>
                <Link href="/admin/pipeline">
                  <Button variant="secondary">Back to pipeline</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
