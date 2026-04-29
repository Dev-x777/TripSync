export type LocationSuggestionKind = "city" | "place" | "neighborhood";
export type LocationSuggestionMode = "city" | "any";

export type LocationSuggestion = {
  id: string;
  kind: LocationSuggestionKind;
  value: string;
  label: string;
  subtitle: string;
  city?: string | null;
  citySlug?: string | null;
  country?: string | null;
  neighborhood?: string | null;
  lat?: number;
  lng?: number;
};
