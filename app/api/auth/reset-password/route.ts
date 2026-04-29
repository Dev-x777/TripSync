import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { resetDemoPassword } from "@/lib/demo-store";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { resetPasswordSchema } from "@/lib/schemas";

const hasDatabaseConfig = !!process.env.MONGODB_URI;

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = resetPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid password reset request." }, { status: 400 });
  }

  if (!hasDatabaseConfig) {
    const ok = await resetDemoPassword(parsed.data.token, parsed.data.password);
    if (!ok) {
      return NextResponse.json({ error: "Reset link is invalid or expired." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, demoMode: true });
  }

  await dbConnect();

  const resetEntry = await PasswordResetToken.findOne({ token: parsed.data.token }).populate("userId").lean();

  if (!resetEntry || (resetEntry as any).expiresAt < new Date()) {
    return NextResponse.json({ error: "Reset link is invalid or expired." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const userId = (resetEntry as any).userId?._id || (resetEntry as any).userId;

  await User.findByIdAndUpdate(userId, { passwordHash });

  await PasswordResetToken.deleteMany({ userId });

  return NextResponse.json({ ok: true });
}
