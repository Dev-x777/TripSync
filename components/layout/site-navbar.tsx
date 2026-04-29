"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, UserCircle2, Sparkles } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

import { NAV_LINKS } from "@/lib/constants";
import { getDashboardLabelForRole, getDefaultRouteForRole } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function SiteNavbar() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const dashboardHref = getDefaultRouteForRole(session?.user?.role);
  const dashboardLabel = getDashboardLabelForRole(session?.user?.role);
  const roleLinks = session?.user?.role === "ADMIN"
    ? [{ href: dashboardHref, label: dashboardLabel }]
    : [];

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-transparent transition-all",
        solid ? "border-tripsync-forest/10 bg-tripsync-ivory/95 backdrop-blur" : "bg-transparent",
      )}
    >
      <div className="shell flex h-20 items-center justify-between gap-4">
        <Link className="flex shrink-0 items-center gap-3" href="/">
          <img alt="TripSync" className="h-11 w-11 shrink-0" src="/images/logo.svg" />
          <div className="leading-none whitespace-nowrap">
            <p className="font-display text-2xl">TripSync</p>
            <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">Real-city travel</p>
          </div>
        </Link>

        <nav className="hidden items-center lg:flex lg:gap-1 xl:gap-2">
          {session?.user?.role !== "ADMIN" && NAV_LINKS.map((link) => (
            <Link
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-tripsync-forest transition hover:bg-tripsync-forest/5 xl:px-4",
                pathname === link.href && "bg-tripsync-forest text-tripsync-ivory hover:bg-tripsync-forest",
              )}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
          {roleLinks.map((link) => (
            <Link
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-tripsync-forest transition hover:bg-tripsync-forest/5 xl:px-4",
                pathname === link.href && "bg-tripsync-forest text-tripsync-ivory hover:bg-tripsync-forest",
              )}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
          {session?.user ? (
            <>
              {session.user.role === "ADMIN" ? (
                <Badge className="whitespace-nowrap" variant="ivory">{session.user.role}</Badge>
              ) : (
                <Link
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-tripsync-amber/40 bg-tripsync-amber/15 px-4 py-2 text-sm font-semibold text-tripsync-forest transition hover:bg-tripsync-amber/30"
                  href="/plus"
                >
                  <Sparkles className="h-3.5 w-3.5 text-tripsync-amber" />
                  Buy Plus
                </Link>
              )}
              <Link className="travel-pill whitespace-nowrap" href="/account">
                <UserCircle2 className="h-4 w-4" />
                {session.user.name}
              </Link>
              <Button className="whitespace-nowrap" onClick={() => signOut({ callbackUrl: "/" })} variant="ghost">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-tripsync-amber/40 bg-tripsync-amber/15 px-4 py-2 text-sm font-semibold text-tripsync-forest transition hover:bg-tripsync-amber/30"
                href="/plus"
              >
                <Sparkles className="h-3.5 w-3.5 text-tripsync-amber" />
                Buy Plus
              </Link>
              <Link className="travel-pill" href="/login">
                Sign in
              </Link>
              <Link href="/itinerary/generate">
                <Button variant="accent">Generate a Trip</Button>
              </Link>
            </>
          )}
        </div>

        <button className="rounded-full border border-tripsync-forest/10 p-3 lg:hidden" onClick={() => setOpen((value) => !value)}>
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {open ? (
        <div className="shell space-y-3 pb-4 lg:hidden">
          <div className="glass-card space-y-2 p-4">
            {session?.user?.role !== "ADMIN" && NAV_LINKS.map((link) => (
              <Link className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-tripsync-forest/5" href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
            {roleLinks.map((link) => (
              <Link className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-tripsync-forest/5" href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
            {session?.user?.role !== "ADMIN" && (
              <Link className="flex items-center gap-2 rounded-2xl bg-tripsync-amber/10 px-4 py-3 text-sm font-semibold text-tripsync-forest hover:bg-tripsync-amber/20" href="/plus">
                <Sparkles className="h-4 w-4 text-tripsync-amber" />
                TripSync Plus
              </Link>
            )}
            <Link className="block rounded-2xl px-4 py-3 text-sm font-medium hover:bg-tripsync-forest/5" href={session?.user ? "/account" : "/login"}>
              {session?.user ? "Account" : "Sign in"}
            </Link>
            {session?.user ? (
              <button 
                className="block w-full text-left rounded-2xl px-4 py-3 text-sm font-medium hover:bg-tripsync-forest/5 text-tripsync-forest" 
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
