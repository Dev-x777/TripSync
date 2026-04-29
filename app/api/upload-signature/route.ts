import { NextResponse } from "next/server";

import { createCloudinarySignature } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(createCloudinarySignature());
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Cloudinary is not configured.",
      },
      { status: 400 },
    );
  }
}
