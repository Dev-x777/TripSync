export type Role = "USER" | "ADMIN";

export type Category = 
  | "HIDDEN_GEM"
  | "LOCAL_FOOD"
  | "STREET_ART"
  | "NATURE"
  | "VIEWPOINT"
  | "ARCHITECTURE"
  | "EXPERIENCE"
  | "NIGHTLIFE";

export type PlaceStatus = 
  | "PENDING"
  | "ADMIN_REVIEW"
  | "LIVE"
  | "REJECTED";

export type ActivityType = 
  | "USER_REGISTERED"
  | "PLACE_SUBMITTED"
  | "REVIEW_SUBMITTED"
  | "PLACE_APPROVED"
  | "PLACE_REJECTED"
  | "ITINERARY_GENERATED"
  | "PLACE_SAVED"
  | "ROLE_CHANGED"
  | "SETTINGS_UPDATED";
