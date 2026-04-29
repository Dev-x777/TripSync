"use client";

import { useMemo, useState, useEffect } from "react";
import { Copy, MapPinned, Printer, Save, Send } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LeafletMap } from "@/components/maps/leaflet-map";
import { normalizeCostLabel } from "@/lib/utils";

type ItineraryContent = {
  city: string;
  days: number;
  bestTimeToVisit: string;
  packingTips: string[];
  localPhrases: { phrase: string; translation: string }[];
  daysPlan: {
    day: number;
    dayTheme: string;
    slots: {
      slot: "Morning" | "Afternoon" | "Evening";
      placeName: string;
      description: string;
      tips: string;
      estimatedDuration: string;
      estimatedCost: string;
      lat: number;
      lng: number;
      isHiddenGem: boolean;
      communityPlaceId: string | null;
    }[];
  }[];
};

function ItineraryChatbot({ locationName, city }: { locationName: string; city: string }) {
  const [messages, setMessages] = useState<{role: 'user'|'bot', content: string}[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMessages([{ role: 'bot', content: `Hi! I'm your AI guide for ${locationName}. Ask me anything about the weather, local customs, transit, or tips!` }]);
  }, [locationName]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      // @ts-ignore
      if (typeof puter === 'undefined') throw new Error("Puter is not loaded");

      const prompt = `You are a helpful travel assistant for "${locationName}" in ${city}. 
The user is asking: "${userMsg}"
Provide a concise, helpful answer specifically for this location. Format your answer nicely using basic HTML tags (like <b>, <ul>, <li>, <p>, <br>) instead of markdown so it renders beautifully in a web UI. Make sure the response is highly readable and aesthetic. Do NOT wrap the response in a markdown code block.`;

      // @ts-ignore
      const response = await puter.ai.chat(prompt);
      const answer = typeof response === 'string' ? response : response?.message?.content || response?.text || "I'm sorry, I couldn't find an answer.";
      
      setMessages(prev => [...prev, { role: 'bot', content: answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: "Failed to get an answer. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 mt-2">
      <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto p-2">
        {messages.map((msg, i) => (
          <div key={i} className={`rounded-2xl p-4 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-tripsync-forest/10 self-end text-tripsync-forest max-w-[85%]' : 'bg-tripsync-amber/10 self-start text-tripsync-forest max-w-[95%] [&_ul]:list-disc [&_ul]:pl-5 [&_li]:mb-1 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_b]:font-semibold'}`}>
            {msg.role === 'user' ? (
              <p className="whitespace-pre-wrap">{msg.content}</p>
            ) : (
              <div dangerouslySetInnerHTML={{ __html: msg.content }} />
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 animate-pulse text-tripsync-amber text-xs p-2 self-start">
            <div className="w-3 h-3 border-2 border-tripsync-amber border-t-transparent rounded-full animate-spin" />
            Thinking...
          </div>
        )}
      </div>
      <form onSubmit={handleSend} className="flex gap-2 items-center">
        <Input 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder={`Ask about ${locationName}...`}
          className="flex-1"
        />
        <Button type="submit" disabled={loading} variant="accent" size="icon" className="shrink-0 w-11 h-11 rounded-2xl">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}

export function ItineraryDisplay({
  itinerary,
  shareToken,
  readOnly = false,
  savedByDefault = false,
}: {
  itinerary: ItineraryContent;
  shareToken?: string;
  readOnly?: boolean;
  savedByDefault?: boolean;
}) {
  const [selectedMarker, setSelectedMarker] = useState<string | undefined>();
  const [saved] = useState(savedByDefault);

  const markers = useMemo(
    () =>
      itinerary.daysPlan.flatMap((day) =>
        day.slots.map((slot) => ({
          id: `${day.day}-${slot.slot}`,
          title: `${day.day}. ${slot.placeName}`,
          lat: slot.lat,
          lng: slot.lng,
          description: slot.description,
          href: slot.communityPlaceId ? `/place/${slot.communityPlaceId}` : undefined,
        })),
      ),
    [itinerary.daysPlan],
  );

  const selectedSlot = useMemo(() => {
    if (!selectedMarker) return null;
    for (const day of itinerary.daysPlan) {
      const slot = day.slots.find(s => `${day.day}-${s.slot}` === selectedMarker);
      if (slot) return slot;
    }
    return null;
  }, [selectedMarker, itinerary.daysPlan]);

  function copyShareLink() {
    if (!shareToken) {
      toast.error("Share link is not ready yet.");
      return;
    }

    navigator.clipboard.writeText(`${window.location.origin}/itinerary/${shareToken}`);
    toast.success("Share link copied.");
  }

  function handleSaveItinerary() {
    if (saved) {
      toast.success("This itinerary is already saved in your account.");
      return;
    }

    toast.message("Guests can still use the share link", {
      description: "Sign in before generating to have TripSync store new itineraries in your account automatically.",
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
      <div className="space-y-4">
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3">
            {!readOnly ? (
              <Button onClick={handleSaveItinerary} variant="accent">
                <Save className="h-4 w-4" />
                {saved ? "Saved to Account" : "Save Itinerary"}
              </Button>
            ) : null}
            <Button onClick={copyShareLink} variant="secondary">
              <Copy className="h-4 w-4" />
              Share Link
            </Button>
            <Button onClick={() => window.print()} variant="ghost">
              <Printer className="h-4 w-4" />
              Print / Export PDF
            </Button>
          </CardContent>
        </Card>

        {itinerary.daysPlan.map((day) => (
          <Card key={day.day}>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Day {day.day}</p>
                  <h3 className="text-2xl">{day.dayTheme}</h3>
                </div>
                <Badge variant="amber">{day.slots.filter((slot) => slot.isHiddenGem).length} hidden gems</Badge>
              </div>

              <div className="space-y-4">
                {day.slots.map((slot) => {
                  const markerId = `${day.day}-${slot.slot}`;

                  return (
                    <button
                      className={`w-full rounded-[24px] border p-4 text-left transition ${selectedMarker === markerId ? "border-tripsync-amber bg-tripsync-amber/10" : "border-tripsync-forest/10 bg-white"
                        }`}
                      key={markerId}
                      onClick={() => setSelectedMarker(markerId)}
                      type="button"
                    >
                      <div className="mb-3 flex flex-wrap items-center gap-3">
                        <Badge variant="ivory">{slot.slot}</Badge>
                        {slot.isHiddenGem ? <Badge variant="amber">Hidden Gem</Badge> : null}
                        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{slot.estimatedDuration}</span>
                        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{normalizeCostLabel(slot.estimatedCost)}</span>
                      </div>
                      <h4 className="text-xl">{slot.placeName}</h4>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{slot.description}</p>
                      <p className="mt-3 text-sm text-tripsync-forest">{slot.tips}</p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <MapPinned className="h-5 w-5 text-tripsync-amber" />
              <div>
                <h3 className="text-2xl">Synced map</h3>
                <p className="text-sm text-muted-foreground">Click a stop to sync the corresponding marker.</p>
              </div>
            </div>
            <LeafletMap markers={markers} selectedId={selectedMarker} showRoute />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl">Ask AI</h3>
              <Badge variant="ivory" className="text-[10px]">Puter.js</Badge>
            </div>
            <ItineraryChatbot 
              locationName={selectedSlot ? selectedSlot.placeName : itinerary.city} 
              city={itinerary.city} 
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <h3 className="text-2xl">Trip notes</h3>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Best time to visit</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{itinerary.bestTimeToVisit}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Packing tips</p>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                {itinerary.packingTips.map((tip) => (
                  <li key={tip}>- {tip}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Local phrases</p>
              <div className="mt-2 space-y-2">
                {itinerary.localPhrases.map((phrase) => {
                  // phrase.phrase may contain native script in parens: "Namaskaram (నమస్కారం)"
                  const scriptMatch = phrase.phrase.match(/\(([^)]+)\)$/);
                  const romanized = phrase.phrase.replace(/\s*\([^)]+\)$/, "").trim();
                  const script = (phrase as any).script || scriptMatch?.[1] || null;

                  return (
                    <div className="rounded-2xl bg-tripsync-forest/5 p-3 text-sm" key={phrase.phrase}>
                      <p className="font-semibold text-tripsync-forest">{romanized}</p>
                      {script ? (
                        <p className="mt-0.5 text-base font-medium text-tripsync-amber">{script}</p>
                      ) : null}
                      <p className="mt-1 text-muted-foreground">{phrase.translation}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
