import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { createDemoUser } from "@/lib/demo-store";
import { sendTripSyncEmail } from "@/lib/email";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import ActivityLog from "@/models/ActivityLog";
import { registerSchema } from "@/lib/schemas";

const hasDatabaseConfig = !!process.env.MONGODB_URI;

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration payload." }, { status: 400 });
  }

  if (!hasDatabaseConfig) {
    const user = await createDemoUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (!user) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    await sendTripSyncEmail({
      to: user.email,
      subject: "Welcome to TripSync",
      eyebrow: "Welcome aboard",
      title: "Your next real-city trip starts here",
      body: `<p>Welcome to TripSync, ${user.name}.</p><p>You can now save places, submit hidden gems, and generate shareable itineraries built around community-verified spots.</p>`,
      cta: {
        href: "/itinerary/generate",
        label: "Generate a trip",
      },
    });

    return NextResponse.json({ ok: true, userId: user.id, demoMode: true });
  }

  await dbConnect();

  const existing = await User.findOne({ email: parsed.data.email.toLowerCase() }).lean();

  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await User.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
  });

  await ActivityLog.create({
    actorId: user._id.toString(),
    action: "USER_REGISTERED",
    detail: `${user.name} created an account`,
    entityId: user._id.toString(),
    entityType: "User",
  });

  await sendTripSyncEmail({
    to: user.email,
    subject: "Welcome to TripSync",
    eyebrow: "Welcome aboard",
    title: "Your next real-city trip starts here",
    body: `<p>Welcome to TripSync, ${user.name}.</p><p>You can now save places, submit hidden gems, and generate shareable itineraries built around community-verified spots.</p>`,
    cta: {
      href: "/itinerary/generate",
      label: "Generate a trip",
    },
  });

  return NextResponse.json({ ok: true, userId: user._id.toString() });
}
