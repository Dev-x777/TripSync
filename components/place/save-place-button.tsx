"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function SavePlaceButton({ placeId, initiallySaved = false }: { placeId: string; initiallySaved?: boolean }) {
  const [saved, setSaved] = useState(initiallySaved);
  const [loading, setLoading] = useState(false);

  async function toggleSave() {
    setLoading(true);

    const response = await fetch(`/api/places/${placeId}/save`, {
      method: "POST",
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(data.error || "Sign in to save places.");
      return;
    }

    setSaved(data.saved);
    toast.success(data.saved ? "Place saved." : "Place removed from saved list.");
  }

  return (
    <Button onClick={toggleSave} variant={saved ? "accent" : "secondary"} disabled={loading}>
      <Heart className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
      {saved ? "Saved" : "Save Place"}
    </Button>
  );
}
