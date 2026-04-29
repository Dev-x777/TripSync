import type { Metadata } from "next";
import Script from "next/script";

import "./globals.css";

import { getSiteSettings } from "@/lib/site-data";
import { AppShell } from "@/components/layout/app-shell";
import { SiteAnnouncement } from "@/components/layout/site-announcement";
import { Providers } from "@/components/providers/providers";

export const metadata: Metadata = {
  title: {
    default: "TripSync",
    template: "%s | TripSync",
  },
  description: "Sync Your Journey. Discover the Real City.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script src="https://js.puter.com/v2/" strategy="beforeInteractive" />
      </head>
      <body className="bg-background font-sans text-foreground antialiased">
        <Providers>
          <SiteAnnouncement enabled={settings.announcementEnabled} message={settings.announcementMessage} />
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
