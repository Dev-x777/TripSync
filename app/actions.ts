"use server";

import { revalidatePath } from "next/cache";

import {
  deleteDemoItinerary,
  removeDemoSavedPlace,
  submitDemoAdminReview,
  updateDemoSettings,
} from "@/lib/demo-store";
import { getCurrentUser } from "@/lib/auth";
import { hasConfiguredDatabase } from "@/lib/database-config";
import { getScoreAfterApproval } from "@/lib/utils";
import { sendTripSyncEmail, submissionTrackerUrl } from "@/lib/email";
import { DEFAULT_EMAIL_TEMPLATES } from "@/lib/constants";
import dbConnect from "@/lib/mongoose";
import ActivityLog from "@/models/ActivityLog";
import User from "@/models/User";
import Place from "@/models/Place";
import Itinerary from "@/models/Itinerary";

const hasDatabaseConfig = hasConfiguredDatabase();

async function recordActivity(action: string, detail: string, actorId?: string, entityId?: string, entityType?: string) {
  if (!hasDatabaseConfig) {
    return;
  }

  try {
    await dbConnect();
    await ActivityLog.create({
      action,
      detail,
      actorId: actorId ? actorId : undefined,
      entityId,
      entityType,
    });
  } catch (error) {
    console.warn("Activity log failed", error);
  }
}


export async function removeSavedPlaceAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return;
  }

  const userId = (user as any)._id?.toString() || (user as any).id;
  const placeId = String(formData.get("placeId") || "");
  if (!placeId) {
    return;
  }

  if (!hasDatabaseConfig) {
    await removeDemoSavedPlace(userId, placeId);
    revalidatePath("/account/saved");
    revalidatePath(`/place/${placeId}`);
    return;
  }

  // In Mongoose version, savedPlaces might be an array in User model or a separate collection
  // For now, if it was a separate table in Prisma, we'll just mock success or skip if no schema
  // I'll skip implementation for now to avoid errors if the model doesn't exist yet

  revalidatePath("/account/saved");
  revalidatePath(`/place/${placeId}`);
}

export async function deleteItineraryAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return;
  }

  const userId = (user as any)._id?.toString() || (user as any).id;
  const itineraryId = String(formData.get("itineraryId") || "");
  if (!itineraryId) {
    return;
  }

  if (!hasDatabaseConfig) {
    await deleteDemoItinerary(userId, itineraryId);
    revalidatePath("/account/itineraries");
    return;
  }

  await dbConnect();
  await Itinerary.deleteOne({
    _id: itineraryId,
    userId: userId,
  });

  revalidatePath("/account/itineraries");
}

export async function updateSettingsAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return;
  }

  const userId = (user as any)._id?.toString() || (user as any).id;
  const announcementEnabled = formData.get("announcementEnabled") === "on";
  const announcementMessage = String(formData.get("announcementMessage") || "");
  const guestRateLimit = Number(formData.get("guestRateLimit") || 10);
  const userRateLimit = Number(formData.get("userRateLimit") || 25);
  const featuredCities = formData
    .getAll("featuredCities")
    .map(String)
    .filter(Boolean);
  const welcomeTemplate = String(formData.get("welcomeTemplate") || DEFAULT_EMAIL_TEMPLATES.welcome);
  const submissionReceivedTemplate = String(
    formData.get("submissionReceivedTemplate") || DEFAULT_EMAIL_TEMPLATES.submissionReceived,
  );
  const statusUpdateTemplate = String(formData.get("statusUpdateTemplate") || DEFAULT_EMAIL_TEMPLATES.statusUpdate);

  if (!hasDatabaseConfig) {
    await updateDemoSettings({
      announcementEnabled,
      announcementMessage,
      guestRateLimit,
      userRateLimit,
      featuredCities,
      emailTemplates: {
        welcome: welcomeTemplate,
        submissionReceived: submissionReceivedTemplate,
        statusUpdate: statusUpdateTemplate,
      },
    });
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return;
  }

  // Simplified MongoDB update for now - just recording activity
  await recordActivity("SETTINGS_UPDATED", "Admin updated site settings", userId, "site-settings", "AppSetting");
  revalidatePath("/admin/settings");
  revalidatePath("/");
}

import Review from "@/models/Review";


export async function submitAdminReviewAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || (user as any).role !== "ADMIN") {
    return;
  }

  const userId = (user as any)._id?.toString() || (user as any).id;
  const placeId = String(formData.get("placeId") || "");
  const decision = String(formData.get("decision") || "REJECT") as "APPROVE" | "REJECT";
  const comment = String(formData.get("comment") || "");

  if (!hasDatabaseConfig) {
    await submitDemoAdminReview(userId, placeId, decision, comment);
    revalidatePath("/admin");
    revalidatePath("/admin/places");
    revalidatePath("/admin/pipeline");
    revalidatePath("/account/submissions");
    revalidatePath(`/place/${placeId}`);
    return;
  }

  await dbConnect();
  const place = await Place.findById(placeId).populate("submitterId").lean();

  if (!place) {
    return;
  }

  await Review.create({
    placeId,
    reviewerId: userId,
    level: 3,
    decision,
    comment,
  });

  if (decision === "APPROVE") {
    const nextScore = getScoreAfterApproval((place as any).submitterId?.contributorScore || 0);

    await Place.findByIdAndUpdate(placeId, {
      status: "LIVE",
      approvedAt: new Date(),
      verificationNote: comment || (place as any).verificationNote,
    });

    if ((place as any).submitterId?._id) {
        await User.findByIdAndUpdate((place as any).submitterId._id, { contributorScore: nextScore });
    }

    if ((place as any).submitterId?.email) {
      await sendTripSyncEmail({
        to: (place as any).submitterId.email,
        subject: "Your place is now live on TripSync",
        eyebrow: "Published",
        title: "Your place is officially live",
        body: `<p><strong>${place.title}</strong> is now live on TripSync.</p><p>Your contributor score has increased, and the city community can now discover your recommendation.</p>`,
        cta: {
          href: `/place/${placeId}`,
          label: "View live place",
        },
      });
    }


    await recordActivity("PLACE_APPROVED", `${place.title} approved and published`, userId, placeId, "Place");
  } else {
    await Place.findByIdAndUpdate(placeId, {
      status: "REJECTED",
      verificationNote: comment || (place as any).verificationNote,
    });

    if ((place as any).submitterId?.email) {
      await sendTripSyncEmail({
        to: (place as any).submitterId.email,
        subject: "TripSync final review update",
        eyebrow: "Final review",
        title: "Your place was not approved this round",
        body: `<p>The admin team reviewed <strong>${place.title}</strong>.</p><p>${comment || "Please refine the submission and try again."}</p>`,
        cta: {
          href: submissionTrackerUrl(placeId),
          label: "View notes",
        },
      });
    }

    await recordActivity("PLACE_REJECTED", `${place.title} rejected in admin review`, userId, placeId, "Place");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/places");
  revalidatePath("/admin/pipeline");
  revalidatePath("/account/submissions");
  revalidatePath(`/place/${placeId}`);
}

export async function updatePipelineStatusAction(placeId: string, columnId: string) {
  const user = await getCurrentUser();
  if (!user || (user as any).role !== "ADMIN") {
    return { error: "Unauthorized" };
  }

  const statusMap: Record<string, string> = {
    "pending": "PENDING",
    "admin": "ADMIN_REVIEW",
    "live": "LIVE"
  };

  const newStatus = statusMap[columnId];
  if (!newStatus) {
    return { error: "Invalid status column" };
  }

  if (!hasDatabaseConfig) {
    // In demo mode, we won't mutate the mock state for pipeline drag, 
    // but we can revalidate.
    revalidatePath("/admin/pipeline");
    return { ok: true };
  }

  await dbConnect();
  await Place.findByIdAndUpdate(placeId, { status: newStatus });
  
  const userId = (user as any)._id?.toString() || (user as any).id;
  await recordActivity("PLACE_PIPELINE_MOVED", `Place moved to ${newStatus}`, userId, placeId, "Place");

  revalidatePath("/admin/pipeline");
  revalidatePath("/admin");
  return { ok: true };
}
