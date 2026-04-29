import { NextResponse } from "next/server";

import { cityCatalog } from "@/lib/city-catalog";
import { hasConfiguredDatabase } from "@/lib/database-config";
import dbConnect from "@/lib/mongoose";
import City from "@/models/City";

const hasDatabaseConfig = hasConfiguredDatabase();

function mapId(doc: any): any {
  if (!doc) return doc;
  if (Array.isArray(doc)) return doc.map(mapId);
  const { _id, ...rest } = doc;
  return { ...rest, id: _id?.toString() || doc.id };
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.toLowerCase() || "";

  if (hasDatabaseConfig) {
    try {
      await dbConnect();
      const cities = await City.find(
        query
          ? {
              $or: [
                { name: { $regex: query, $options: "i" } },
                { country: { $regex: query, $options: "i" } },
              ],
            }
          : {},
      )
        .sort({ name: 1 })
        .lean();

      return NextResponse.json(mapId(cities));
    } catch {
      // Fall back to the shared catalog if the database is temporarily unavailable.
    }
  }

  return NextResponse.json(
    cityCatalog
      .filter((city) => [city.name, city.country].join(" ").toLowerCase().includes(query))
      .map((city, index) => ({
        id: `city-${city.slug}`,
        name: city.name,
        slug: city.slug,
        country: city.country,
        summary: city.summary,
        bestTimeToVisit: city.bestTimeToVisit,
        localTips: city.localTips,
        heroImage: city.heroImage,
        cardImage: city.cardImage,
        lat: city.lat,
        lng: city.lng,
        featuredOrder: index + 1,
      })),
  );
}
