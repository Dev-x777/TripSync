import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { authOptions } from "@/lib/auth";
import { generateTripSyncItinerary } from "@/lib/claude";
import { hasConfiguredDatabase } from "@/lib/database-config";
import { createDemoItineraryRecord, listDemoCommunityPlaces } from "@/lib/demo-store";
import { filterPlacesForLocation } from "@/lib/location-search";
import dbConnect from "@/lib/mongoose";
import Place from "@/models/Place";
import Itinerary from "@/models/Itinerary";
import ActivityLog from "@/models/ActivityLog";
import { itineraryRequestSchema } from "@/lib/schemas";

const hasDatabaseConfig = hasConfiguredDatabase();

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const body = await request.json();
  const parsed = itineraryRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid itinerary request." }, { status: 400 });
  }

  const focusQuery = parsed.data.city.trim();
  const citySlug = parsed.data.citySlug?.trim() || undefined;

  if (hasDatabaseConfig) {
    await dbConnect();
  }

  const candidatePlaces: any[] = hasDatabaseConfig
    ? await Place.find({
        status: "LIVE",
        $or: [
          ...(citySlug ? [{ citySlug }] : []),
          { title: { $regex: focusQuery, $options: "i" } },
          { description: { $regex: focusQuery, $options: "i" } },
          { city: { $regex: focusQuery, $options: "i" } },
          { neighborhood: { $regex: focusQuery, $options: "i" } },
        ],
      })
        .limit(48)
        .sort({ isFeatured: -1, approvedAt: -1 })
        .lean()
    : await listDemoCommunityPlaces();

  // Map candidatePlaces to include 'id' instead of '_id' for compatibility
  const mappedPlaces = candidatePlaces.map((p: any) => ({
    ...p,
    id: p._id?.toString() || p.id,
  }));

  const places = filterPlacesForLocation(mappedPlaces, focusQuery, citySlug, 18);

  const itinerary = await generateTripSyncItinerary(
    parsed.data,
    places.map((place) => ({
      id: place.id,
      title: place.title,
      description: place.description,
      category: place.category,
      tags: place.tags,
      lat: place.lat,
      lng: place.lng,
      isHiddenGem: place.category === "HIDDEN_GEM",
      city: place.city,
      citySlug: place.citySlug,
      neighborhood: place.neighborhood,
    })),
  );

  if (!hasDatabaseConfig) {
    const record = await createDemoItineraryRecord(parsed.data, itinerary, session?.user?.id || null);

    return NextResponse.json({
      shareToken: record.shareToken,
      itinerary,
      saved: Boolean(session?.user?.id),
      demoMode: true,
    });
  }

  const userId = session?.user?.id ? new mongoose.Types.ObjectId(session.user.id) : null;

  const record = await Itinerary.create({
    city: parsed.data.city,
    citySlug: parsed.data.citySlug,
    days: parsed.data.days,
    interests: parsed.data.interests,
    budget: parsed.data.budget,
    pace: parsed.data.pace,
    content: itinerary,
    userId: userId as any,
  });

  await ActivityLog.create({
    actorId: userId as any,
    action: "ITINERARY_GENERATED",
    detail: `Generated ${parsed.data.days}-day itinerary for ${parsed.data.city}`,
    entityId: record._id.toString(),
    entityType: "Itinerary",
  });

  return NextResponse.json({
    shareToken: record.shareToken,
    itinerary,
    saved: Boolean(session?.user?.id),
  });
}
