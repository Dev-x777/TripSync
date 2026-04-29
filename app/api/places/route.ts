import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";
import { submitDemoPlace } from "@/lib/demo-store";
import { sendTripSyncEmail, submissionTrackerUrl } from "@/lib/email";
import dbConnect from "@/lib/mongoose";
import Place from "@/models/Place";
import ActivityLog from "@/models/ActivityLog";
import { placeSubmissionSchema } from "@/lib/schemas";
import { normalizeCostLabel } from "@/lib/utils";

const hasDatabaseConfig = !!process.env.MONGODB_URI;

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "You must be signed in to submit a place." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = placeSubmissionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid place submission." }, { status: 400 });
  }

  if (!hasDatabaseConfig) {
    const id = await submitDemoPlace(parsed.data, session.user.id);

    if (session.user.email) {
      await sendTripSyncEmail({
        to: session.user.email,
        subject: "We received your TripSync submission",
        eyebrow: "Submission received",
        title: "Your place is in the review queue",
        body: `<p>Thanks for submitting <strong>${parsed.data.title}</strong>.</p><p>Your submission ID is <strong>${id}</strong> and you can track its moderation status any time.</p>`,
        cta: {
          href: submissionTrackerUrl(id),
          label: "Track submission",
        },
      });
    }

    return NextResponse.json({ ok: true, id, demoMode: true });
  }

  await dbConnect();

  const place = await Place.create({
    title: parsed.data.title,
    description: parsed.data.description,
    submitterTip: parsed.data.submitterTip,
    city: parsed.data.city,
    citySlug: parsed.data.citySlug,
    neighborhood: parsed.data.neighborhood || undefined,
    lat: parsed.data.lat,
    lng: parsed.data.lng,
    category: parsed.data.category,
    tags: parsed.data.tags,
    openingHours: parsed.data.openingHours || undefined,
    costRange: normalizeCostLabel(parsed.data.costRange),
    images: parsed.data.images,
    status: "PENDING",
    submitterId: session.user.id,
  });

  await ActivityLog.create({
    actorId: session.user.id,
    action: "PLACE_SUBMITTED",
    detail: `${place.title} submitted for review`,
    entityId: place._id.toString(),
    entityType: "Place",
  });

  if (session.user.email) {
    await sendTripSyncEmail({
      to: session.user.email,
      subject: "We received your TripSync submission",
      eyebrow: "Submission received",
      title: "Your place is in the review queue",
      body: `<p>Thanks for submitting <strong>${place.title}</strong>.</p><p>Your submission ID is <strong>${place._id.toString()}</strong> and you can track its moderation status any time.</p>`,
      cta: {
        href: submissionTrackerUrl(place._id.toString()),
        label: "Track submission",
      },
    });
  }

  return NextResponse.json({ ok: true, id: place._id.toString() });
}
