"use client";

import { usePathname } from "next/navigation";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";

const hideFooterPrefixes = ["/admin"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideFooter = hideFooterPrefixes.some((prefix) => pathname.startsWith(prefix));

  return (
    <>
      <SiteNavbar />
      <main className="min-h-[calc(100vh-5rem)]">{children}</main>
      {!hideFooter ? <SiteFooter /> : null}
    </>
  );
}
