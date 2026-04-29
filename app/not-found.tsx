import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center gap-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-5xl">This city page took a wrong turn.</h1>
      <p className="max-w-2xl text-muted-foreground">
        The page you requested could not be found, but there are still plenty of real-city discoveries waiting.
      </p>
      <Link href="/">
        <Button variant="accent">Return home</Button>
      </Link>
    </div>
  );
}
