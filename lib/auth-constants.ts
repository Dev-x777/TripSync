const vercelPreviewUrl = process.env.VERCEL_URL
  ? process.env.VERCEL_URL.startsWith("http")
    ? process.env.VERCEL_URL
    : `https://${process.env.VERCEL_URL}`
  : null;

export const defaultSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || vercelPreviewUrl || "http://localhost:3000";
export const authSecret = process.env.NEXTAUTH_SECRET || "tripsync-local-dev-secret";

if (!process.env.NEXT_PUBLIC_SITE_URL) {
  process.env.NEXT_PUBLIC_SITE_URL = defaultSiteUrl;
}


if (!process.env.NEXTAUTH_URL) {
  process.env.NEXTAUTH_URL = defaultSiteUrl;
}

if (!process.env.NEXTAUTH_SECRET) {
  process.env.NEXTAUTH_SECRET = authSecret;
}
