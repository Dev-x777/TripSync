import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { toggleDemoSavedPlace } from "@/lib/demo-store";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import ActivityLog from "@/models/ActivityLog";

const hasDatabaseConfig = !!process.env.MONGODB_URI;

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const placeId = params.id;

  if (!hasDatabaseConfig) {
    const saved = await toggleDemoSavedPlace(userId, placeId);
    return NextResponse.json({ saved, demoMode: true });
  }

  await dbConnect();

  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const isSaved = (user as any).savedPlaces?.includes(placeId);

  if (isSaved) {
    await User.findByIdAndUpdate(userId, {
      $pull: { savedPlaces: placeId },
    });

    return NextResponse.json({ saved: false });
  }

  await User.findByIdAndUpdate(userId, {
    $addToSet: { savedPlaces: placeId },
  });

  await ActivityLog.create({
    actorId: userId,
    action: "PLACE_SAVED",
    detail: `Saved place ${placeId}`,
    entityId: placeId,
    entityType: "Place",
  });

  return NextResponse.json({ saved: true });
}
