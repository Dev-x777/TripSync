import Link from "next/link";
import { Heart, MapPin, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PLACE_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type PlaceCardProps = {
  id: string;
  title: string;
  city: string;
  neighborhood?: string | null;
  image: string;
  category: string;
  hiddenGem?: boolean;
  description: string;
};

export function PlaceCard({ id, title, city, neighborhood, image, category, hiddenGem, description }: PlaceCardProps) {
  const categoryMeta = PLACE_CATEGORIES.find((item) => item.value === category);

  return (
    <Card className="group overflow-hidden p-0">
      <div className="relative overflow-hidden">
        <img alt={title} className="h-64 w-full object-cover transition duration-500 group-hover:scale-105" src={image} />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <Badge className={cn("backdrop-blur", categoryMeta?.accent)}>{categoryMeta?.label ?? category}</Badge>
          <button className="rounded-full bg-white/90 p-2 text-tripsync-forest shadow-sm">
            <Heart className="h-4 w-4" />
          </button>
        </div>
      </div>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {city}
            {neighborhood ? ` / ${neighborhood}` : ""}
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-tripsync-amber" />
            Verified
          </span>
          {hiddenGem ? <Badge variant="amber">Hidden Gem</Badge> : null}
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl">{title}</h3>
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
        <Link className="travel-pill" href={`/place/${id}`}>
          View details
        </Link>
      </CardContent>
    </Card>
  );
}
