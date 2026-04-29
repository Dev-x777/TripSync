import Link from "next/link";

import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  href,
  cta,
}: {
  title: string;
  description: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="glass-card flex flex-col items-center gap-4 p-10 text-center">
      <div className="rounded-full bg-tripsync-forest/5 p-4 text-3xl">::</div>
      <div className="space-y-2">
        <h3 className="text-2xl">{title}</h3>
        <p className="max-w-xl text-muted-foreground">{description}</p>
      </div>
      {href && cta ? (
        <Link href={href}>
          <Button variant="accent">{cta}</Button>
        </Link>
      ) : null}
    </div>
  );
}
