import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ReviewCard({
  place,
  href,
  actionLabel,
}: {
  place: {
    id: string;
    title: string;
    city: string;
    category: string;
    images: string[];
    submittedBy?: { name?: string | null } | null;
    createdAt?: Date | string;
  };
  href: string;
  actionLabel: string;
}) {
  return (
    <Card>
      <CardContent className="grid gap-4 pt-6 md:grid-cols-[180px,1fr,auto] md:items-center">
        <img alt={place.title} className="h-40 w-full rounded-[24px] object-cover md:h-32" src={place.images[0]} />
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="amber">{place.category}</Badge>
            <span className="text-sm text-muted-foreground">{place.city}</span>
          </div>
          <div>
            <h3 className="text-2xl">{place.title}</h3>
            <p className="text-sm text-muted-foreground">Submitted by {place.submittedBy?.name || "TripSync member"}</p>
          </div>
        </div>
        <Link href={href}>
          <Button variant="accent">{actionLabel}</Button>
        </Link>
      </CardContent>
    </Card>
  );
}
