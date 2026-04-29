import Anthropic from "@anthropic-ai/sdk";

import { getLocalPhrasesForCity } from "@/lib/city-catalog";
import { findCatalogCityBySlug, getLocationContext } from "@/lib/location-search";
import type { ItineraryRequestInput, ItineraryResponse } from "@/lib/schemas";
import { itineraryResponseSchema } from "@/lib/schemas";
import { normalizeCostLabel } from "@/lib/utils";

type CommunityPlace = {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  lat: number;
  lng: number;
  isHiddenGem: boolean;
  city?: string;
  citySlug?: string;
  neighborhood?: string | null;
};

function buildSyntheticPlaces(input: ItineraryRequestInput): CommunityPlace[] {
  const catalogCity = findCatalogCityBySlug(input.citySlug);
  const context = getLocationContext(input.city, input.citySlug);
  // Use globally resolved coords if provided (from Nominatim), else catalog, else Delhi
  const baseLat = input.cityLat ?? catalogCity?.lat ?? 28.6139;
  const baseLng = input.cityLng ?? catalogCity?.lng ?? 77.209;

  return [
    {
      id: `synthetic-${input.citySlug || "focus"}-1`,
      title: `${context.focusLabel} Arrival Walk`,
      description: `A gentle first loop around ${context.headline} so you can get your bearings, notice the local rhythm, and map out what deserves a longer stop later in the day.`,
      category: "EXPERIENCE",
      tags: ["arrival", "walk", "orientation"],
      lat: baseLat,
      lng: baseLng,
      isHiddenGem: false,
      city: context.cityName,
      citySlug: input.citySlug,
      neighborhood: context.isFocusedPlace ? context.focusLabel : null,
    },
    {
      id: `synthetic-${input.citySlug || "focus"}-2`,
      title: `${context.focusLabel} Local Food Pause`,
      description: `A flexible food-and-people-watching stop near ${context.headline}, ideal for reading the neighborhood between larger anchors and finding a more lived-in pace.`,
      category: "LOCAL_FOOD",
      tags: ["food", "locals", "pause"],
      lat: Number((baseLat + 0.008).toFixed(6)),
      lng: Number((baseLng + 0.008).toFixed(6)),
      isHiddenGem: true,
      city: context.cityName,
      citySlug: input.citySlug,
      neighborhood: context.isFocusedPlace ? context.focusLabel : null,
    },
    {
      id: `synthetic-${input.citySlug || "focus"}-3`,
      title: `${context.focusLabel} Golden Hour Circuit`,
      description: `An evening route that keeps you close to ${context.headline}, giving the itinerary a strong finish without forcing long cross-city jumps.`,
      category: "VIEWPOINT",
      tags: ["sunset", "walking", "evening"],
      lat: Number((baseLat + 0.014).toFixed(6)),
      lng: Number((baseLng + 0.014).toFixed(6)),
      isHiddenGem: false,
      city: context.cityName,
      citySlug: input.citySlug,
      neighborhood: context.isFocusedPlace ? context.focusLabel : null,
    },
  ];
}

function buildFallbackItinerary(input: ItineraryRequestInput, places: CommunityPlace[]): ItineraryResponse {
  const seededPlaces = places.length ? places : buildSyntheticPlaces(input);
  const context = getLocationContext(input.city, input.citySlug, seededPlaces);
  const daysPlan = Array.from({ length: input.days }, (_, index) => {
    const offset = index * 3;
    const selected = [
      seededPlaces[offset % seededPlaces.length],
      seededPlaces[(offset + 1) % seededPlaces.length],
      seededPlaces[(offset + 2) % seededPlaces.length],
    ];

    return {
      day: index + 1,
      dayTheme: context.isFocusedPlace
        ? `${input.interests[index % input.interests.length]} around ${context.focusLabel}`
        : `${input.interests[index % input.interests.length]} x Local Rhythm`,
      slots: selected.map((place, slotIndex) => ({
        slot: (slotIndex === 0 ? "Morning" : slotIndex === 1 ? "Afternoon" : "Evening") as "Morning" | "Afternoon" | "Evening",
        placeName: place.title,
        description: `${place.description} The plan keeps the pace ${input.pace.toLowerCase()} and matches a ${input.budget.toLowerCase()} budget without losing character.`,
        tips: `Pair this stop with a short neighborhood wander and look for ${place.tags[0]?.toLowerCase() || "local details"} nearby.`,
        estimatedDuration: slotIndex === 1 ? "2-3 hours" : "90 minutes",
        estimatedCost: normalizeCostLabel(slotIndex === 2 ? "$15-30" : "$5-15"),
        lat: place.lat,
        lng: place.lng,
        isHiddenGem: place.isHiddenGem,
        communityPlaceId: place.id ?? null,
      })),
    };
  });

  return {
    city: input.city,
    days: input.days,
    bestTimeToVisit: context.isFocusedPlace
      ? `Late morning into golden hour works especially well around ${context.focusLabel}, when the area has energy without peak-hour pressure.`
      : "Late morning into golden hour gives you the best balance of energy, light, and manageable crowds.",
    packingTips: [
      "Pack one light layer for indoor-outdoor temperature shifts.",
      "Keep offline maps and one backup battery ready for long explore days.",
      "Leave room in your day for one spontaneous detour.",
    ],
    localPhrases: getLocalPhrasesForCity(input.citySlug, input.city),
    daysPlan,
  };
}

export async function generateTripSyncItinerary(input: ItineraryRequestInput, places: CommunityPlace[]) {
  const context = getLocationContext(input.city, input.citySlug, places);
  const fallback = buildFallbackItinerary(input, places);

  if (!process.env.ANTHROPIC_API_KEY) {
    return fallback;
  }

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const systemPrompt = `You are TripSync's expert travel curator. Your job is to generate personalized, authentic itineraries that blend well-known highlights with hidden local gems.
You have access to the following community-verified places in and around ${context.cityName}: ${JSON.stringify(places)}.
Prioritize including these real community spots where they fit the user's interests.
Always respond with valid JSON only, no markdown, no explanation.`;

  const userPrompt = `Generate a ${input.days}-day itinerary centered on ${context.headline} for a traveler interested in: ${input.interests.join(", ")}.
Budget level: ${input.budget}. Travel pace: ${input.pace}.
If the focus is a neighborhood, landmark, or sub-area rather than a whole city, keep the plan anchored nearby instead of bouncing randomly across the wider city.
Include a mix of iconic spots and hidden gems. For each slot include:
placeName, description (2-3 sentences), tips, estimatedDuration, estimatedCost,
lat, lng, isHiddenGem (boolean), communityPlaceId (if from DB, else null).
Also include: dayTheme, packingTips array, bestTimeToVisit string,
5 LOCAL PHRASES — CRITICAL: use the actual LOCAL LANGUAGE spoken at ${context.cityName}. Examples: Telugu for Hyderabad/Warangal/Visakhapatnam, Tamil for Chennai/Madurai/Coimbatore, Kannada for Bengaluru/Mysuru, Malayalam for Kochi/Thiruvananthapuram, Marathi for Mumbai/Pune, Bengali for Kolkata, Hindi for Delhi/Agra/Jaipur, Japanese for Tokyo/Kyoto/Osaka, Arabic for Marrakech/Dubai/Cairo, French for Paris/Lyon, Italian for Rome/Venice/Florence, Spanish for Madrid/Barcelona, Korean for Seoul/Busan, Mandarin for Beijing/Shanghai, Thai for Bangkok, etc. Include native script in parentheses after romanization wherever applicable.
Use the following top-level shape:
{
  "city": string,
  "days": number,
  "bestTimeToVisit": string,
  "packingTips": string[],
  "localPhrases": [{ "phrase": string, "translation": string }],
  "daysPlan": [{ "day": number, "dayTheme": string, "slots": [{ "slot": "Morning" | "Afternoon" | "Evening", ... }] }]
}`;

  try {
    const response = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
      max_tokens: 4000,
      temperature: 0.6,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const textResponse = response.content
      .map((block) => ("text" in block ? block.text : ""))
      .join("")
      .trim();

    const parsed = itineraryResponseSchema.parse(JSON.parse(textResponse));
    return parsed;
  } catch (error) {
    console.error("Claude itinerary generation failed, using fallback.", error);
    return fallback;
  }
}
