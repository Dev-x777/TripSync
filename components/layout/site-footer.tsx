import Link from "next/link";

import { Button } from "@/components/ui/button";

export function SiteFooter() {
  return (
    <footer className="border-t border-tripsync-forest/10 bg-white/80">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr,1fr,1fr]">
        <div className="space-y-4">
          <img alt="TripSync" className="h-12 w-12" src="/images/logo.svg" />
          <div className="space-y-2">
            <h3 className="text-3xl">Sync Your Journey. Discover the Real City.</h3>
            <p className="max-w-md text-sm leading-7 text-muted-foreground">
              TripSync blends AI-crafted itineraries with local knowledge, so every city feels personal instead of prepackaged.
            </p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row">
            <input
              className="h-11 flex-1 rounded-full border border-tripsync-forest/10 bg-tripsync-ivory px-4 text-sm outline-none"
              placeholder="Subscribe for fresh city drops"
              type="email"
            />
            <Button type="submit" variant="accent">
              Join newsletter
            </Button>
          </form>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Explore</p>
          <div className="space-y-2 text-sm">
            <Link className="block hover:text-tripsync-forest" href="/explore">
              Hidden gems map
            </Link>
            <Link className="block hover:text-tripsync-forest" href="/itinerary/generate">
              AI itinerary generator
            </Link>
            <Link className="block hover:text-tripsync-forest" href="/submit">
              Submit a place
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Company</p>
          <div className="space-y-2 text-sm">
            <Link className="block hover:text-tripsync-forest" href="/about">
              Our story
            </Link>
            <Link className="block hover:text-tripsync-forest" href="/login">
              Login
            </Link>
            <Link className="block hover:text-tripsync-forest" href="/register">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
