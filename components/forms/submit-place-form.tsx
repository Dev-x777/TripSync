"use client";

import { useMemo, useState } from "react";
import { LocateFixed, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { COST_OPTIONS, PLACE_CATEGORIES } from "@/lib/constants";
import type { LocationSuggestion } from "@/lib/location-types";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LocationAutocomplete } from "@/components/shared/location-autocomplete";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LeafletMap } from "@/components/maps/leaflet-map";

type CityOption = {
  name: string;
  slug: string;
};

const DEMO_UPLOAD_PLACEHOLDER =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";

export function SubmitPlaceForm({ cities }: { cities: CityOption[] }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedCitySlug, setSelectedCitySlug] = useState("");
  const [lat, setLat] = useState("35.6762");
  const [lng, setLng] = useState("139.6503");
  const [files, setFiles] = useState<FileList | null>(null);

  const markers = useMemo(
    () => [
      {
        id: "preview",
        title: "Submission preview",
        lat: Number(lat || 0),
        lng: Number(lng || 0),
      },
    ],
    [lat, lng],
  );

  async function uploadImages() {
    if (!files?.length) {
      return [DEMO_UPLOAD_PLACEHOLDER];
    }

    const signatureResponse = await fetch("/api/upload-signature");
    const signatureData = await signatureResponse.json().catch(() => ({}));

    if (!signatureResponse.ok) {
      // Fallback: Upload as base64 Data URLs if Cloudinary isn't configured
      const uploads = await Promise.all(
        Array.from(files).map(async (file) => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }),
      );
      return uploads;
    }

    const uploads = await Promise.all(
      Array.from(files).map(async (file) => {
        const form = new FormData();
        form.append("file", file);
        form.append("api_key", signatureData.apiKey);
        form.append("timestamp", String(signatureData.timestamp));
        form.append("signature", signatureData.signature);
        form.append("folder", signatureData.folder);

        const response = await fetch(`https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`, {
          method: "POST",
          body: form,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error?.message || "Image upload failed.");
        }

        return data.secure_url as string;
      }),
    );

    return uploads;
  }

  async function onSubmit(formData: FormData) {
    setIsSubmitting(true);

    try {
      const images = await uploadImages();
      const payload = {
        title: String(formData.get("title") || ""),
        city: selectedCity,
        citySlug: selectedCitySlug,
        neighborhood: String(formData.get("neighborhood") || ""),
        category: String(formData.get("category") || "HIDDEN_GEM"),
        description: String(formData.get("description") || ""),
        submitterTip: String(formData.get("submitterTip") || ""),
        tags: String(formData.get("tags") || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        costRange: String(formData.get("costRange") || "Free"),
        images,
        lat: Number(lat),
        lng: Number(lng),
        confirmRealPlace: true,
      };

      const response = await fetch("/api/places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Submission failed.");
      }

      toast.success(`Submission sent. ID: ${data.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(String(position.coords.latitude));
        setLng(String(position.coords.longitude));
      },
      () => toast.error("Location access was blocked."),
    );
  }

  function handleCitySuggestion(suggestion: LocationSuggestion | null) {
    const knownCity =
      suggestion?.citySlug
        ? cities.find((city) => city.slug === suggestion.citySlug)
        : cities.find((city) => city.name.toLowerCase() === selectedCity.trim().toLowerCase());

    setSelectedCitySlug(knownCity?.slug || suggestion?.citySlug || slugify(selectedCity.trim()));
  }

  return (
    <form action={onSubmit} className="grid gap-6 lg:grid-cols-[1fr,0.9fr]">
      <Card>
        <CardContent className="grid gap-5 pt-6 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Title</label>
            <Input maxLength={80} name="title" placeholder="Place title" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">City</label>
            <LocationAutocomplete
              mode="city"
              onSuggestionSelect={handleCitySuggestion}
              onValueChange={(value) => {
                setSelectedCity(value);
                const knownCity = cities.find((city) => city.name.toLowerCase() === value.trim().toLowerCase());
                setSelectedCitySlug(knownCity?.slug || slugify(value));
              }}
              placeholder="Start typing a city"
              required
              value={selectedCity}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Neighborhood</label>
            <Input name="neighborhood" placeholder="Neighborhood" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <select className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm" name="category">
              {PLACE_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Estimated cost</label>
            <select className="h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm" name="costRange">
              {COST_OPTIONS.map((cost) => (
                <option key={cost} value={cost}>
                  {cost}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Description</label>
            <Textarea maxLength={1000} minLength={100} name="description" placeholder="Why should a traveler go here?" required />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Why is this special?</label>
            <Textarea maxLength={500} minLength={50} name="submitterTip" placeholder="Share the local context or insider angle." required />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Tags</label>
            <Input name="tags" placeholder="coffee, sunset, locals, architecture" />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium">Images</label>
            <label className="flex cursor-pointer items-center gap-3 rounded-[24px] border border-dashed border-tripsync-forest/20 bg-tripsync-forest/5 px-5 py-4 text-sm text-muted-foreground">
              <UploadCloud className="h-5 w-5 text-tripsync-forest" />
              <span>Upload 1-6 images to Cloudinary</span>
              <input className="hidden" multiple onChange={(event) => setFiles(event.target.files)} type="file" />
            </label>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Latitude</label>
            <Input onChange={(event) => setLat(event.target.value)} value={lat} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Longitude</label>
            <Input onChange={(event) => setLng(event.target.value)} value={lng} />
          </div>

          <div className="md:col-span-2">
            <Button onClick={useMyLocation} type="button" variant="secondary">
              <LocateFixed className="h-4 w-4" />
              Use my location
            </Button>
          </div>

          <label className="md:col-span-2 flex items-start gap-3 rounded-[24px] border border-tripsync-forest/10 bg-tripsync-forest/5 px-4 py-4 text-sm">
            <input className="mt-1" defaultChecked name="confirmRealPlace" type="checkbox" />
            <span>I confirm this place is real and accurately described.</span>
          </label>

          <div className="md:col-span-2">
            <Button disabled={isSubmitting} type="submit" variant="accent">
              {isSubmitting ? "Submitting..." : "Submit for review"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div>
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Live preview</p>
            <h3 className="text-2xl">Drop your pin</h3>
          </div>
          <LeafletMap height={520} markers={markers} />
          <p className="text-sm text-muted-foreground">
            The place enters the moderation pipeline as soon as you submit. You’ll get a submission ID and status tracker link.
          </p>
        </CardContent>
      </Card>
    </form>
  );
}
