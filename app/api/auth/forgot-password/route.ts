import crypto from "node:crypto";
import { NextResponse } from "next/server";

import { createDemoPasswordReset } from "@/lib/demo-store";
import { sendTripSyncEmail } from "@/lib/email";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { forgotPasswordSchema } from "@/lib/schemas";
import { absoluteUrl } from "@/lib/utils";

const hasDatabaseConfig = !!process.env.MONGODB_URI;

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
  }

  if (!hasDatabaseConfig) {
    const result = await createDemoPasswordReset(parsed.data.email);
    return NextResponse.json(result);
  }

  await dbConnect();

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).lean();

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");

    await PasswordResetToken.create({
      userId: (user as any)._id,
      token,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    });

    await sendTripSyncEmail({
      to: (user as any).email,
      subject: "Reset your TripSync password",
      eyebrow: "Security",
      title: "Password reset requested",
      body: `<p>If you asked to reset your TripSync password, use the link below within the next hour.</p>`,
      cta: {
        href: absoluteUrl(`/reset-password?token=${token}`),
        label: "Reset password",
      },
    });
  }

  return NextResponse.json({ ok: true });
}
