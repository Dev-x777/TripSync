"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center">
      <p className="eyebrow">500</p>
      <h1 className="text-5xl">TripSync hit a rough patch.</h1>
      <p className="max-w-2xl text-muted-foreground">
        Something went wrong while loading this city experience. Try again, or head back to the homepage.
      </p>
      <div className="flex gap-3">
        <Button onClick={reset} variant="accent">
          Try again
        </Button>
        <Link href="/">
          <Button variant="secondary">Go home</Button>
        </Link>
      </div>
    </div>
  );
}
