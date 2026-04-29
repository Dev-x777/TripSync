import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    app: "TripSync",
    backend: "Next.js App Router API",
    language: "TypeScript",
    runtime: "Node.js on Vercel",
    timestamp: new Date().toISOString(),
  });
}
