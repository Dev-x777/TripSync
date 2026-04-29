"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { BUDGET_OPTIONS, INTEREST_OPTIONS, TRAVEL_FACTS, TRAVEL_PACE_OPTIONS } from "@/lib/constants";
import type { LocationSuggestion } from "@/lib/location-types";
import { slugify } from "@/lib/utils";
import { LocationAutocomplete } from "@/components/shared/location-autocomplete";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ItineraryDisplay } from "@/components/itinerary/itinerary-display";
import dynamic from "next/dynamic";

const MiniMap = dynamic(() => import("@/components/maps/mini-map").then(m => m.MiniMap), { ssr: false });

type CityOption = {
  name: string;
  slug: string;
};

type InitialLocation = {
  city: string;
  citySlug: string;
  cityLat: number | null;
  cityLng: number | null;
  startStep: number;
};

export function ItineraryWizard({
  cities,
  initialLocation,
}: {
  cities: CityOption[];
  initialLocation?: Partial<InitialLocation>;
}) {
  const hasInitialLocation = Boolean(initialLocation?.city?.trim());
  const initialStep = hasInitialLocation ? Math.min(Math.max(initialLocation?.startStep || 2, 2), 3) : 1;
  const [step, setStep] = useState(initialStep);
  const [city, setCity] = useState(initialLocation?.city || "");
  const [citySlug, setCitySlug] = useState(initialLocation?.citySlug || "");
  const [cityLat, setCityLat] = useState(initialLocation?.cityLat ?? null);
  const [cityLng, setCityLng] = useState(initialLocation?.cityLng ?? null);
  const [mapCoords, setMapCoords] = useState<{ lat: number; lng: number; label: string } | null>(
    initialLocation?.cityLat != null && initialLocation?.cityLng != null && initialLocation?.city
      ? { lat: initialLocation.cityLat, lng: initialLocation.cityLng, label: initialLocation.city }
      : null,
  );
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState("Mid-range");
  const [pace, setPace] = useState("Balanced");
  const [interests, setInterests] = useState<string[]>(["Food", "Hidden Gems"]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ shareToken: string; itinerary: any; saved: boolean } | null>(null);

  const progress = useMemo(() => (step / 5) * 100, [step]);

  async function generateItinerary() {
    setStep(4);
    setIsGenerating(true);

    const response = await fetch("/api/itinerary/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city,
        citySlug,
        cityLat,
        cityLng,
        startDate: startDate || new Date().toISOString().slice(0, 10),
        days,
        interests,
        budget,
        pace,
      }),
    });

    const data = await response.json();
    setIsGenerating(false);

    if (!response.ok) {
      toast.error(data.error || "Trip generation failed.");
      setStep(3);
      return;
    }

    setResult(data);
    setStep(5);
  }

  function toggleInterest(value: string) {
    setInterests((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value].slice(0, 6),
    );
  }

  function handleLocationSelect(suggestion: LocationSuggestion | null) {
    const knownCity =
      suggestion?.citySlug
        ? cities.find((item) => item.slug === suggestion.citySlug)
        : cities.find((item) => item.name.toLowerCase() === city.trim().toLowerCase());

    setCitySlug(knownCity?.slug || suggestion?.citySlug || slugify(city.trim()));

    // Store coordinates if provided (from Nominatim global results)
    const s = suggestion as any;
    if (s?.lat && s?.lng) {
      setCityLat(s.lat);
      setCityLng(s.lng);
      setMapCoords({ lat: s.lat, lng: s.lng, label: suggestion?.label || city });
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Step {step} of 5</p>
            <p className="text-sm text-muted-foreground">Build your city rhythm</p>
          </div>
          <Progress value={progress} />
        </CardContent>
      </Card>

      {step === 1 ? (
        <Card>
          <CardContent className="space-y-5">
            <h2 className="text-3xl">Where are you headed?</h2>
            <p className="text-sm text-muted-foreground">
              Type any city, neighborhood, or landmark anywhere in the world — TripSync will generate your route.
            </p>
            <LocationAutocomplete
              mode="any"
              onSuggestionSelect={handleLocationSelect}
              onValueChange={(value) => {
                setCity(value);
                const knownCity = cities.find((item) => item.name.toLowerCase() === value.trim().toLowerCase());
                setCitySlug(knownCity?.slug || slugify(value));
              }}
              placeholder="Try Hyderabad, Chennai, Paris, Seoul, Santorini..."
              required
              value={city}
            />

            {/* Live map preview */}
            {mapCoords ? (
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">📍 Selected location</p>
                <MiniMap label={mapCoords.label} lat={mapCoords.lat} lng={mapCoords.lng} />
                <p className="text-xs text-center text-muted-foreground">
                  {mapCoords.lat.toFixed(4)}, {mapCoords.lng.toFixed(4)}
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-[20px] bg-tripsync-forest/5 py-6 text-sm text-muted-foreground">
                🌍 Select a city above to preview its location on the map
              </div>
            )}

            <Button disabled={city.trim().length < 2} onClick={() => setStep(2)} variant="accent">
              Continue
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardContent className="space-y-5">
            <h2 className="text-3xl">When and how long?</h2>
            {city ? (
              <div className="rounded-[20px] border border-tripsync-forest/10 bg-tripsync-forest/5 px-4 py-3 text-sm text-tripsync-forest">
                Planning around <span className="font-semibold">{city}</span>
              </div>
            ) : null}
            <Input onChange={(event) => setStartDate(event.target.value)} type="date" value={startDate} />
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Days</span>
                <span>{days}</span>
              </div>
              <input
                className="w-full accent-[#1B4332]"
                max={10}
                min={1}
                onChange={(event) => setDays(Number(event.target.value))}
                type="range"
                value={days}
              />
            </div>
            <div className="flex gap-3">
              <Button onClick={() => setStep(1)} variant="ghost">
                Back
              </Button>
              <Button onClick={() => setStep(3)} variant="accent">
                Continue
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl">What is your style?</h2>
              <p className="text-sm text-muted-foreground">Choose a few interests, then set budget and travel pace.</p>
            </div>
            {city ? (
              <div className="rounded-[20px] border border-tripsync-forest/10 bg-tripsync-forest/5 px-4 py-3 text-sm text-tripsync-forest">
                Destination locked to <span className="font-semibold">{city}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              {INTEREST_OPTIONS.map((interest) => (
                <button
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    interests.includes(interest)
                      ? "border-tripsync-forest bg-tripsync-forest text-tripsync-ivory"
                      : "border-tripsync-forest/10 bg-white text-tripsync-forest"
                  }`}
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  type="button"
                >
                  {interest}
                </button>
              ))}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Budget</p>
                <div className="grid gap-2">
                  {BUDGET_OPTIONS.map((item) => (
                    <button
                      className={`rounded-2xl border px-4 py-3 text-left ${
                        budget === item ? "border-tripsync-amber bg-tripsync-amber/10" : "border-tripsync-forest/10 bg-white"
                      }`}
                      key={item}
                      onClick={() => setBudget(item)}
                      type="button"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Travel pace</p>
                <div className="grid gap-2">
                  {TRAVEL_PACE_OPTIONS.map((item) => (
                    <button
                      className={`rounded-2xl border px-4 py-3 text-left ${
                        pace === item ? "border-tripsync-amber bg-tripsync-amber/10" : "border-tripsync-forest/10 bg-white"
                      }`}
                      key={item}
                      onClick={() => setPace(item)}
                      type="button"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => setStep(2)} variant="ghost">
                Back
              </Button>
              <Button onClick={generateItinerary} variant="accent">
                Generate TripSync itinerary
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {step === 4 ? (
        <Card>
          <CardContent className="space-y-6 py-14 text-center">
            <p className="eyebrow">Generating</p>
            <h2 className="text-4xl">Syncing your route with the city</h2>
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-tripsync-forest/10 border-t-tripsync-amber" />
            <div className="space-y-2">
              {TRAVEL_FACTS.map((fact, index) => (
                <p className={`text-sm text-muted-foreground ${index === 0 ? "animate-pulseline" : ""}`} key={fact}>
                  {fact}
                </p>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{isGenerating ? "Calling TripSync AI and weaving in community gems..." : "Almost there..."}</p>
          </CardContent>
        </Card>
      ) : null}

      {step === 5 && result ? (
        <ItineraryDisplay itinerary={result.itinerary} savedByDefault={Boolean(result.saved)} shareToken={result.shareToken} />
      ) : null}
    </div>
  );
}
