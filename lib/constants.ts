export const SITE_NAME = "TripSync";
export const SITE_TAGLINE = "Sync Your Journey. Discover the Real City.";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/bookings", label: "Bookings" },
  { href: "/itinerary/generate", label: "AI Itinerary" },
  { href: "/submit", label: "Submit a Place" },
  { href: "/about", label: "About" },
];

export const ACCOUNT_LINKS = [
  { href: "/account", label: "Profile" },
  { href: "/account/itineraries", label: "Itineraries" },
  { href: "/account/saved", label: "Saved Places" },
  { href: "/account/submissions", label: "Submissions" },
];

export const PLACE_CATEGORIES = [
  { value: "HIDDEN_GEM", label: "Hidden Gem", accent: "bg-amber-100 text-amber-900" },
  { value: "LOCAL_FOOD", label: "Local Food & Drink", accent: "bg-rose-100 text-rose-900" },
  { value: "STREET_ART", label: "Street Art & Culture", accent: "bg-fuchsia-100 text-fuchsia-900" },
  { value: "NATURE", label: "Nature & Outdoors", accent: "bg-emerald-100 text-emerald-900" },
  { value: "VIEWPOINT", label: "Viewpoint", accent: "bg-sky-100 text-sky-900" },
  { value: "ARCHITECTURE", label: "Architecture", accent: "bg-stone-200 text-stone-900" },
  { value: "EXPERIENCE", label: "Experience", accent: "bg-violet-100 text-violet-900" },
  { value: "NIGHTLIFE", label: "Nightlife", accent: "bg-slate-800 text-white" },
];

export const INTEREST_OPTIONS = [
  "Food",
  "Art",
  "History",
  "Nature",
  "Nightlife",
  "Hidden Gems",
  "Shopping",
  "Architecture",
  "Wellness",
  "Adventure",
];

export const BUDGET_OPTIONS = ["Backpacker", "Mid-range", "Luxury"];
export const TRAVEL_PACE_OPTIONS = ["Relaxed", "Balanced", "Power Tourist"];

export const COST_OPTIONS = ["Free", "Under ₹500", "₹500–₹1,500", "₹1,500–₹3,000", "₹3,000+"];

export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const PLACE_STATUS_LABELS: Record<string, string> = {
  PENDING: "Submitted",
  LEVEL1: "Level 1 Review",
  LEVEL2: "Level 2 Review",
  ADMIN_REVIEW: "Admin Review",
  LIVE: "Live",
  REJECTED: "Rejected",
};

export const ROLE_LABELS: Record<string, string> = {
  USER: "Explorer",
  ADMIN: "Admin",
};

export const HOME_STATS = [
  "12,400 places verified",
  "340 cities",
  "89,000 itineraries generated",
];

export const DEFAULT_SITE_SETTINGS = {
  announcementEnabled: true,
  announcementMessage: "Fresh city drops live this week across Tokyo, Barcelona, and Marrakech.",
  guestRateLimit: 10,
  userRateLimit: 25,
};

export const DEFAULT_EMAIL_TEMPLATES = {
  welcome: "Welcome to TripSync, where AI-crafted city plans meet community-verified local proof.",
  submissionReceived: "We received your place submission and added it to the moderation queue.",
  statusUpdate: "Your TripSync submission status has changed. Open your account to see the latest notes.",
};

export const TRAVEL_FACTS = [
  "Barcelona has more blocks of Modernisme architecture than many cities have museums.",
  "Tokyo train stations double as neighborhoods, each with its own rhythm and food scene.",
  "Marrakech rooftops feel different at golden hour than almost anywhere else in the medina.",
  "The best city days usually leave space for one unplanned detour.",
  "Local markets are often the fastest way to understand a city's daily tempo.",
];
