import type { Category } from "@prisma/client";

import { normalizeCostLabel, slugify } from "@/lib/utils";

export type CityCatalogEntry = {
  name: string;
  slug: string;
  country: string;
  summary: string;
  bestTimeToVisit: string;
  localTips: string[];
  heroImage: string;
  cardImage: string;
  lat: number;
  lng: number;
  neighborhoods: string[];
  titleFragments: string[];
};

export const cityCatalog: CityCatalogEntry[] = [
  {
    name: "Tokyo",
    slug: "tokyo",
    country: "Japan",
    summary:
      "Tokyo rewards curiosity with layers: slow coffee counters, vinyl basements, lantern-lit river walks, station neighborhoods, and design details hidden one floor above eye level.",
    bestTimeToVisit: "March to May and October to November",
    localTips: ["Look one floor up for cafes and jazz bars.", "Ride a local line beyond the obvious hubs."],
    heroImage: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?auto=format&fit=crop&w=1200&q=80",
    lat: 35.6762,
    lng: 139.6503,
    neighborhoods: ["Yanaka", "Shimokitazawa", "Nakameguro", "Kagurazaka", "Koenji"],
    titleFragments: ["Alley Coffee Lab", "Vinyl Staircase", "Lantern Walk", "Market Side Room", "Ceramic Courtyard"],
  },
  {
    name: "Barcelona",
    slug: "barcelona",
    country: "Spain",
    summary:
      "Barcelona moves between sea breeze, vermut counters, neighborhood plazas, art studios, tiled passages, and long evenings that feel designed for wandering.",
    bestTimeToVisit: "April to June and September to October",
    localTips: ["Plan around vermut hour.", "Blend headline architecture with neighborhood time."],
    heroImage: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1505731132164-b8f5e7d232d4?auto=format&fit=crop&w=1200&q=80",
    lat: 41.3874,
    lng: 2.1686,
    neighborhoods: ["Poblenou", "Sant Antoni", "Gracia", "El Born", "Montjuic"],
    titleFragments: ["Vermut Counter", "Atelier Courtyard", "Mirador Staircase", "Tile Passage", "Late-Night Bakery"],
  },
  {
    name: "Marrakech",
    slug: "marrakech",
    country: "Morocco",
    summary:
      "Marrakech is atmosphere first: roof terraces, artisan lanes, cool gardens, call-to-prayer echo, market energy, and shade-heavy pauses between vivid bursts of color.",
    bestTimeToVisit: "March to May and late September to November",
    localTips: ["Start early and pause midday.", "Ask artisans where they go after work."],
    heroImage: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80",
    lat: 31.6295,
    lng: -7.9811,
    neighborhoods: ["Medina", "Ben Youssef", "Agdal", "Kasbah", "Mellah"],
    titleFragments: ["Roof Mint Tea Set", "Artisan Lane", "Garden Date Walk", "Spice Courtyard", "Sunset Terrace"],
  },
  {
    name: "Mumbai",
    slug: "mumbai",
    country: "India",
    summary:
      "Mumbai runs on layered energy: art deco curves, sea-face walks, old Irani cafes, market density, and neighborhood pockets that feel cinematic after dark.",
    bestTimeToVisit: "November to February",
    localTips: ["Go early for the sea breeze and late for the food scene.", "Mix south-city walks with one lived-in neighborhood stop."],
    heroImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80",
    lat: 19.076,
    lng: 72.8777,
    neighborhoods: ["Colaba", "Bandra", "Fort", "Kala Ghoda", "Versova"],
    titleFragments: ["Sea Link Walk", "Cafe Corner", "Art Deco Balcony", "Night Market Stop", "Monsoon Rooftop"],
  },
  {
    name: "Chennai",
    slug: "chennai",
    country: "India",
    summary:
      "Chennai opens up through temple geometry, Marina light, filter coffee rituals, music-season memory, and neighborhoods where food and everyday rhythm matter as much as landmarks.",
    bestTimeToVisit: "November to February",
    localTips: ["Start early to beat the heat and keep evenings open for beach or food walks.", "Mix one heritage stop with one lived-in neighborhood cafe or tiffin break."],
    heroImage: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 13.0827,
    lng: 80.2707,
    neighborhoods: ["Mylapore", "Adyar", "George Town", "Besant Nagar", "Royapettah"],
    titleFragments: ["Filter Coffee Stop", "Beach Sunrise Walk", "Sabha Corner", "Temple Tank Pause", "Tiffin House Run"],
  },
  {
    name: "New Delhi",
    slug: "new-delhi",
    country: "India",
    summary:
      "New Delhi balances imperial avenues, old-city lanes, garden tombs, neighborhood food runs, and a constant shift between scale and intimacy.",
    bestTimeToVisit: "October to March",
    localTips: ["Start heritage mornings early.", "Pair one monument with one market or food lane."],
    heroImage: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=1200&q=80",
    lat: 28.6139,
    lng: 77.209,
    neighborhoods: ["Lodhi", "Shahjahanabad", "Hauz Khas", "Sunder Nagar", "Chanakyapuri"],
    titleFragments: ["Bazaar Passage", "Garden Tomb Walk", "Cafe Verandah", "Late Chaat Stop", "Craft Courtyard"],
  },
  {
    name: "Bengaluru",
    slug: "bengaluru",
    country: "India",
    summary:
      "Bengaluru feels best through its greenery, microbreweries, breakfast institutions, design-led neighborhoods, and easy shifts between calm and buzz.",
    bestTimeToVisit: "October to February",
    localTips: ["Breakfast first, neighborhoods after.", "Lean into gardens, bookstores, and slow cafe pockets."],
    heroImage: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=1200&q=80",
    lat: 12.9716,
    lng: 77.5946,
    neighborhoods: ["Indiranagar", "Basavanagudi", "Malleshwaram", "Cubbon Park", "Jayanagar"],
    titleFragments: ["Brewery Lane", "Filter Coffee Club", "Bookshop Terrace", "Garden Pause", "Sunset Terrace"],
  },
  {
    name: "Jaipur",
    slug: "jaipur",
    country: "India",
    summary:
      "Jaipur mixes palace geometry, bazaars, craft workshops, rooftop evenings, and desert-toned neighborhoods where the pace softens at golden hour.",
    bestTimeToVisit: "October to March",
    localTips: ["Do forts early and bazaars later.", "Ask artisans what lane they recommend after work."],
    heroImage: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80",
    lat: 26.9124,
    lng: 75.7873,
    neighborhoods: ["Pink City", "Bapu Bazaar", "C Scheme", "Amer Road", "Civil Lines"],
    titleFragments: ["Haveli Balcony", "Block Print Studio", "Bazaar Turn", "Rooftop Chai Spot", "Stepwell Pause"],
  },
  {
    name: "Kochi",
    slug: "kochi",
    country: "India",
    summary:
      "Kochi moves through harbor light, old warehouses, cafe courtyards, ferry rhythms, spice history, and art spaces tucked into coastal streets.",
    bestTimeToVisit: "November to February",
    localTips: ["Use ferries when you can.", "Let one harbor walk stretch longer than planned."],
    heroImage: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    lat: 9.9312,
    lng: 76.2673,
    neighborhoods: ["Fort Kochi", "Mattancherry", "Jew Town", "Ernakulam", "Vypin"],
    titleFragments: ["Harbor Walk", "Cafe Courtyard", "Spice Warehouse", "Ferry Sunset", "Biennale Lane"],
  },
  {
    name: "Kolkata",
    slug: "kolkata",
    country: "India",
    summary:
      "Kolkata rewards slow curiosity with tram lines, coffee houses, riverfront air, book lanes, old mansions, and deep neighborhood food memory.",
    bestTimeToVisit: "October to February",
    localTips: ["Start with a walk and tea.", "Pair one cultural stop with one old-school snack counter."],
    heroImage: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=1600&q=80",
    cardImage: "https://images.unsplash.com/photo-1536421469767-80559bb6f5e1?auto=format&fit=crop&w=1200&q=80",
    lat: 22.5726,
    lng: 88.3639,
    neighborhoods: ["College Street", "Kumartuli", "Park Street", "North Kolkata", "Prinsep"],
    titleFragments: ["Coffee House Table", "Book Lane Drift", "Riverside Pause", "Mansion Balcony", "Late Cutlet Stop"],
  },
  {
    name: "London",
    slug: "london",
    country: "United Kingdom",
    summary: "London is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    lat: 51.5074,
    lng: -0.1278,
    neighborhoods: ["Soho", "Shoreditch", "Camden", "Notting Hill", "Greenwich"],
    titleFragments: ["Pub Corner", "Vintage Market", "Canal Walk", "Tea Room", "Hidden Mews"],
  },
  {
    name: "Paris",
    slug: "paris",
    country: "France",
    summary: "Paris is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 48.8566,
    lng: 2.3522,
    neighborhoods: ["Le Marais", "Montmartre", "Saint-Germain", "Belleville", "Canal Saint-Martin"],
    titleFragments: ["Bistro Table", "Seine Walk", "Hidden Courtyard", "Bakery Corner", "Artisan Studio"],
  },
  {
    name: "Rome",
    slug: "rome",
    country: "Italy",
    summary: "Rome is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    lat: 41.9028,
    lng: 12.4964,
    neighborhoods: ["Trastevere", "Testaccio", "Monti", "Prati", "Centro Storico"],
    titleFragments: ["Piazza Fountain", "Ruins Walk", "Trattoria Table", "Gelato Corner", "Hidden Fresco"],
  },
  {
    name: "New York",
    slug: "new-york",
    country: "United States",
    summary: "New York is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    lat: 40.7128,
    lng: -74.006,
    neighborhoods: ["West Village", "Williamsburg", "Lower East Side", "Harlem", "Astoria"],
    titleFragments: ["Brownstone Stoop", "Pizza Slice", "Hidden Speakeasy", "Park Bench", "Record Store"],
  },
  {
    name: "Kyoto",
    slug: "kyoto",
    country: "Japan",
    summary: "Kyoto is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    lat: 35.0116,
    lng: 135.7681,
    neighborhoods: ["Gion", "Higashiyama", "Arashiyama", "Fushimi", "Nakagyo"],
    titleFragments: ["Matcha Stand", "Temple Garden", "Bamboo Path", "Hidden Shrine", "Izakaya Counter"],
  },
  {
    name: "Osaka",
    slug: "osaka",
    country: "Japan",
    summary: "Osaka is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    lat: 34.6937,
    lng: 135.5023,
    neighborhoods: ["Dotonbori", "Namba", "Umeda", "Shinsekai", "Tennoji"],
    titleFragments: ["Takoyaki Stand", "Neon Alley", "Hidden Bar", "Castle Park", "Retro Arcade"],
  },
  {
    name: "Seoul",
    slug: "seoul",
    country: "South Korea",
    summary: "Seoul is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 37.5665,
    lng: 126.978,
    neighborhoods: ["Hongdae", "Itaewon", "Gangnam", "Myeongdong", "Bukchon"],
    titleFragments: ["Hanok Courtyard", "Street Food Stall", "Neon Alley", "Hidden Cafe", "River Park"],
  },
  {
    name: "Bangkok",
    slug: "bangkok",
    country: "Thailand",
    summary: "Bangkok is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 13.7563,
    lng: 100.5018,
    neighborhoods: ["Sukhumvit", "Silom", "Ari", "Thong Lo", "Chinatown"],
    titleFragments: ["Night Market", "Street Food Cart", "Hidden Temple", "Canal Boat", "Rooftop Bar"],
  },
  {
    name: "Singapore",
    slug: "singapore",
    country: "Singapore",
    summary: "Singapore is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 1.3521,
    lng: 103.8198,
    neighborhoods: ["Tiong Bahru", "Chinatown", "Little India", "Kampong Glam", "Katong"],
    titleFragments: ["Hawker Center", "Heritage Shophouse", "Hidden Bar", "Garden Walk", "Coffee Shop"],
  },
  {
    name: "Dubai",
    slug: "dubai",
    country: "United Arab Emirates",
    summary: "Dubai is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 25.2048,
    lng: 55.2708,
    neighborhoods: ["Downtown", "Dubai Marina", "Deira", "Jumeirah", "Al Fahidi"],
    titleFragments: ["Desert Dune", "Spice Souk", "Hidden Cafe", "Marina Walk", "Heritage Courtyard"],
  },
  {
    name: "Istanbul",
    slug: "istanbul",
    country: "Turkey",
    summary: "Istanbul is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 41.0082,
    lng: 28.9784,
    neighborhoods: ["Beyoglu", "Kadikoy", "Sultanahmet", "Balat", "Besiktas"],
    titleFragments: ["Bosphorus View", "Hidden Cistern", "Tea Garden", "Bazaar Alley", "Kebab Stand"],
  },
  {
    name: "Athens",
    slug: "athens",
    country: "Greece",
    summary: "Athens is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 37.9838,
    lng: 23.7275,
    neighborhoods: ["Plaka", "Monastiraki", "Koukaki", "Exarcheia", "Kolonaki"],
    titleFragments: ["Acropolis View", "Taverna Table", "Hidden Ruin", "Cafe Terrace", "Market Stall"],
  },
  {
    name: "Budapest",
    slug: "budapest",
    country: "Hungary",
    summary: "Budapest is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 47.4979,
    lng: 19.0402,
    neighborhoods: ["District V", "Jewish Quarter", "Buda Castle", "Ujbuda", "Erzsebetvaros"],
    titleFragments: ["Ruin Bar", "Thermal Bath", "Hidden Courtyard", "Danube Walk", "Cafe Table"],
  },
  {
    name: "Prague",
    slug: "prague",
    country: "Czechia",
    summary: "Prague is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 50.0755,
    lng: 14.4378,
    neighborhoods: ["Old Town", "Mala Strana", "Vinohrady", "Zizkov", "Holesovice"],
    titleFragments: ["Castle View", "Hidden Garden", "Pub Corner", "Cobblestone Lane", "Cafe Table"],
  },
  {
    name: "Vienna",
    slug: "vienna",
    country: "Austria",
    summary: "Vienna is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 48.2082,
    lng: 16.3738,
    neighborhoods: ["Innere Stadt", "Neubau", "Leopoldstadt", "Mariahilf", "Josefstadt"],
    titleFragments: ["Coffee House Table", "Palace Garden", "Hidden Courtyard", "Market Stall", "Wine Tavern"],
  },
  {
    name: "Lisbon",
    slug: "lisbon",
    country: "Portugal",
    summary: "Lisbon is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    lat: 38.7223,
    lng: -9.1393,
    neighborhoods: ["Alfama", "Bairro Alto", "Principe Real", "Chiado", "Graca"],
    titleFragments: ["Miradouro View", "Fado Bar", "Hidden Courtyard", "Pastelaria Corner", "Tram Stop"],
  },
  {
    name: "Porto",
    slug: "porto",
    country: "Portugal",
    summary: "Porto is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    lat: 41.1579,
    lng: -8.6291,
    neighborhoods: ["Ribeira", "Baixa", "Cedofeita", "Vila Nova de Gaia", "Foz"],
    titleFragments: ["River View", "Wine Cellar", "Hidden Cafe", "Tile Wall", "Market Stall"],
  },
  {
    name: "Madrid",
    slug: "madrid",
    country: "Spain",
    summary: "Madrid is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 40.4168,
    lng: -3.7038,
    neighborhoods: ["Malasana", "Chueca", "La Latina", "Lavapies", "Salamanca"],
    titleFragments: ["Tapas Bar", "Plaza Bench", "Hidden Courtyard", "Market Stall", "Cafe Terrace"],
  },
  {
    name: "Amsterdam",
    slug: "amsterdam",
    country: "Netherlands",
    summary: "Amsterdam is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    lat: 52.3676,
    lng: 4.9041,
    neighborhoods: ["Jordaan", "De Pijp", "Oud-West", "Centrum", "Noord"],
    titleFragments: ["Canal Walk", "Brown Cafe", "Hidden Courtyard", "Market Stall", "Bike Path"],
  },
  {
    name: "Munich",
    slug: "munich",
    country: "Germany",
    summary: "Munich is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 48.1351,
    lng: 11.582,
    neighborhoods: ["Altstadt", "Schwabing", "Maxvorstadt", "Glockenbach", "Haidhausen"],
    titleFragments: ["Beer Garden Table", "Palace Garden", "Hidden Courtyard", "Market Stall", "Cafe Terrace"],
  },
  {
    name: "Berlin",
    slug: "berlin",
    country: "Germany",
    summary: "Berlin is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    lat: 52.52,
    lng: 13.405,
    neighborhoods: ["Mitte", "Kreuzberg", "Neukolln", "Friedrichshain", "Prenzlauer Berg"],
    titleFragments: ["Street Art Alley", "Hidden Courtyard", "Club Line", "Park Bench", "Cafe Table"],
  },
  {
    name: "Chicago",
    slug: "chicago",
    country: "United States",
    summary: "Chicago is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    lat: 41.8781,
    lng: -87.6298,
    neighborhoods: ["Wicker Park", "Logan Square", "Lincoln Park", "West Loop", "River North"],
    titleFragments: ["Lakefront Walk", "Pizza Place", "Hidden Speakeasy", "Park Bench", "Blues Club"],
  },
  {
    name: "Los Angeles",
    slug: "los-angeles",
    country: "United States",
    summary: "Los Angeles is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 34.0522,
    lng: -118.2437,
    neighborhoods: ["Silver Lake", "Venice", "Arts District", "Echo Park", "West Hollywood"],
    titleFragments: ["Beach Walk", "Taco Truck", "Hidden Cafe", "Hike Trail", "Record Store"],
  },
  {
    name: "San Francisco",
    slug: "san-francisco",
    country: "United States",
    summary: "San Francisco is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    lat: 37.7749,
    lng: -122.4194,
    neighborhoods: ["Mission", "Castro", "Hayes Valley", "North Beach", "Marina"],
    titleFragments: ["Bridge View", "Cable Car Stop", "Hidden Park", "Cafe Terrace", "Book Store"],
  },
  {
    name: "Sydney",
    slug: "sydney",
    country: "Australia",
    summary: "Sydney is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    lat: -33.8688,
    lng: 151.2093,
    neighborhoods: ["Surry Hills", "Bondi", "Newtown", "The Rocks", "Paddington"],
    titleFragments: ["Harbour View", "Beach Walk", "Hidden Cafe", "Pub Corner", "Coastal Trail"],
  },
  {
    name: "Melbourne",
    slug: "melbourne",
    country: "Australia",
    summary: "Melbourne is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: -37.8136,
    lng: 144.9631,
    neighborhoods: ["Fitzroy", "St Kilda", "CBD", "Richmond", "South Yarra"],
    titleFragments: ["Laneway Cafe", "Street Art Alley", "Hidden Bar", "Tram Stop", "Market Stall"],
  },
  {
    name: "Cape Town",
    slug: "cape-town",
    country: "South Africa",
    summary: "Cape Town is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    lat: -33.9249,
    lng: 18.4241,
    neighborhoods: ["Bo-Kaap", "Camps Bay", "Woodstock", "Sea Point", "City Bowl"],
    titleFragments: ["Mountain View", "Beach Walk", "Hidden Cafe", "Market Stall", "Wine Estate"],
  },
  {
    name: "Pune",
    slug: "pune",
    country: "India",
    summary: "Pune is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 18.5204,
    lng: 73.8567,
    neighborhoods: ["Koregaon Park", "Viman Nagar", "Kalyani Nagar", "FC Road", "Camp"],
    titleFragments: ["Cafe Table", "Hidden Bakery", "Street Food Stand", "Park Walk", "Heritage Corner"],
  },
  {
    name: "Hyderabad",
    slug: "hyderabad",
    country: "India",
    summary: "Hyderabad is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    lat: 17.385,
    lng: 78.4867,
    neighborhoods: ["Jubilee Hills", "Banjara Hills", "Gachibowli", "Hitec City", "Charminar"],
    titleFragments: ["Biryani Point", "Lake View", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"],
  },
  {
    name: "Ahmedabad",
    slug: "ahmedabad",
    country: "India",
    summary: "Ahmedabad is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    lat: 23.0225,
    lng: 72.5714,
    neighborhoods: ["Vastrapur", "Prahlad Nagar", "Navrangpura", "Satellite", "Old City"],
    titleFragments: ["Pol House", "Riverfront Walk", "Hidden Cafe", "Street Food Stand", "Heritage Corner"],
  },
  {
    name: "Surat",
    slug: "surat",
    country: "India",
    summary: "Surat is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    lat: 21.1702,
    lng: 72.8311,
    neighborhoods: ["Adajan", "Vesu", "Piplod", "Varachha", "City Light"],
    titleFragments: ["Street Food Stand", "Tapi River Walk", "Hidden Cafe", "Diamond Market", "Heritage Corner"],
  },
  {
    name: "Varanasi",
    slug: "varanasi",
    country: "India",
    summary: "Varanasi is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    lat: 25.3176,
    lng: 82.9739,
    neighborhoods: ["Ghats", "Lanka", "Cantonment", "Sigra", "Bhelupur"],
    titleFragments: ["Ghat Walk", "Hidden Temple", "Chaat Stand", "Ganga View", "Heritage Corner"],
  },
  {
    name: "Agra",
    slug: "agra",
    country: "India",
    summary: "Agra is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    lat: 27.1767,
    lng: 78.0081,
    neighborhoods: ["Taj Ganj", "Fatehabad Road", "Sikandra", "Dayal Bagh", "Cantonment"],
    titleFragments: ["Taj View", "Hidden Cafe", "Street Food Stand", "Heritage Walk", "Bazaar Alley"],
  },
  {
    name: "Chandigarh",
    slug: "chandigarh",
    country: "India",
    summary: "Chandigarh is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    lat: 30.7333,
    lng: 76.7794,
    neighborhoods: ["Sector 17", "Sector 35", "Sector 43", "Sector 22", "Sector 9"],
    titleFragments: ["Lake Walk", "Garden Pause", "Hidden Cafe", "Street Food Stand", "Heritage Corner"],
  },
  {
    name: "Amritsar",
    slug: "amritsar",
    country: "India",
    summary: "Amritsar is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 31.634,
    lng: 74.8723,
    neighborhoods: ["Golden Temple Area", "Ranjit Avenue", "Civil Lines", "Putligarh", "Majitha Road"],
    titleFragments: ["Temple View", "Dhaba Table", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"],
  },
  {
    name: "Udaipur",
    slug: "udaipur",
    country: "India",
    summary: "Udaipur is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    lat: 24.5854,
    lng: 73.7125,
    neighborhoods: ["City Palace Area", "Fateh Sagar", "Pichola", "Sukhadia Circle", "Bapu Bazaar"],
    titleFragments: ["Lake View", "Hidden Cafe", "Palace Balcony", "Heritage Walk", "Bazaar Alley"],
  },
  {
    name: "Jodhpur",
    slug: "jodhpur",
    country: "India",
    summary: "Jodhpur is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 26.2389,
    lng: 73.0243,
    neighborhoods: ["Mehrangarh Fort Area", "Clock Tower", "Sardarpura", "Ratanada", "Mandore"],
    titleFragments: ["Fort View", "Blue City Lane", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"],
  },
  {
    name: "Shimla",
    slug: "shimla",
    country: "India",
    summary: "Shimla is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    lat: 31.1048,
    lng: 77.1734,
    neighborhoods: ["Mall Road", "Ridge", "Jakhoo", "Chhota Shimla", "Sanjauli"],
    titleFragments: ["Mountain View", "Heritage Walk", "Hidden Cafe", "Pine Trail", "Bazaar Alley"],
  },
  {
    name: "Manali",
    slug: "manali",
    country: "India",
    summary: "Manali is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    lat: 32.2396,
    lng: 77.1887,
    neighborhoods: ["Old Manali", "Mall Road", "Vashisht", "Aleo", "Prini"],
    titleFragments: ["River Walk", "Pine Trail", "Hidden Cafe", "Mountain View", "Heritage Corner"],
  },
  {
    name: "Darjeeling",
    slug: "darjeeling",
    country: "India",
    summary: "Darjeeling is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    cardImage: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
    lat: 27.036,
    lng: 88.2627,
    neighborhoods: ["Mall Road", "Chowrasta", "Ghum", "Kurseong", "Kalimpong"],
    titleFragments: ["Mountain View", "Tea Garden", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"],
  },

];

export const catalogImageBank = [
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1464790719320-516ecd75af6c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518544889280-7d9f0f3b2939?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
];

// ── Phrase library keyed by language ─────────────────────────────────────────
const PHRASES_BY_LANGUAGE: Record<string, { phrase: string; translation: string; script?: string }[]> = {
  japanese: [
    { phrase: "Arigato gozaimasu", translation: "Thank you very much", script: "ありがとうございます" },
    { phrase: "Sumimasen", translation: "Excuse me / Sorry", script: "すみません" },
    { phrase: "Oishii!", translation: "Delicious!", script: "おいしい！" },
    { phrase: "Ikura desu ka?", translation: "How much is it?", script: "いくらですか？" },
    { phrase: "Doko desu ka?", translation: "Where is it?", script: "どこですか？" },
  ],
  catalan: [
    { phrase: "Bon dia", translation: "Good morning" },
    { phrase: "Si us plau", translation: "Please" },
    { phrase: "Gràcies", translation: "Thank you" },
    { phrase: "Quant val?", translation: "How much is it?" },
    { phrase: "On és?", translation: "Where is it?" },
  ],
  spanish: [
    { phrase: "Buenos días", translation: "Good morning" },
    { phrase: "Por favor", translation: "Please" },
    { phrase: "Gracias", translation: "Thank you" },
    { phrase: "¿Cuánto cuesta?", translation: "How much is it?" },
    { phrase: "¿Dónde está?", translation: "Where is it?" },
  ],
  arabic: [
    { phrase: "Salam alaikum", translation: "Peace be upon you / Hello", script: "السلام عليكم" },
    { phrase: "Shukran", translation: "Thank you", script: "شكراً" },
    { phrase: "Bshal?", translation: "How much is it?", script: "بشحال؟" },
    { phrase: "Min fadlak", translation: "Please", script: "من فضلك" },
    { phrase: "Wayn?", translation: "Where?", script: "وين؟" },
  ],
  hindi: [
    { phrase: "Namaste", translation: "Hello / Greetings" },
    { phrase: "Shukriya", translation: "Thank you" },
    { phrase: "Kitna hai?", translation: "How much is it?" },
    { phrase: "Yahan se kaise?", translation: "How to get there from here?" },
    { phrase: "Bahut accha!", translation: "Very good!" },
  ],
  tamil: [
    { phrase: "Vanakkam", translation: "Hello / Greetings", script: "வணக்கம்" },
    { phrase: "Nandri", translation: "Thank you", script: "நன்றி" },
    { phrase: "Evvalavu?", translation: "How much?", script: "எவ்வளவு?" },
    { phrase: "Enga irukku?", translation: "Where is it?", script: "எங்க இருக்கு?" },
    { phrase: "Romba nalla irukku!", translation: "It's very good!", script: "ரொம்ப நல்லா இருக்கு!" },
  ],
  telugu: [
    { phrase: "Namaskaram", translation: "Hello / Greetings", script: "నమస్కారం" },
    { phrase: "Dhanyavaadalu", translation: "Thank you", script: "ధన్యవాదాలు" },
    { phrase: "Entha?", translation: "How much?", script: "ఎంత?" },
    { phrase: "Ekkada undi?", translation: "Where is it?", script: "ఎక్కడ ఉంది?" },
    { phrase: "Chala bagundi!", translation: "Very good!", script: "చాలా బాగుంది!" },
  ],
  kannada: [
    { phrase: "Namaskara", translation: "Hello / Greetings", script: "ನಮಸ್ಕಾರ" },
    { phrase: "Dhanyavaadagalu", translation: "Thank you", script: "ಧನ್ಯವಾದಗಳು" },
    { phrase: "Eshtu?", translation: "How much?", script: "ಎಷ್ಟು?" },
    { phrase: "Elli ide?", translation: "Where is it?", script: "ಎಲ್ಲಿ ಇದೆ?" },
    { phrase: "Tumba chennaagide!", translation: "Very good!", script: "ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!" },
  ],
  malayalam: [
    { phrase: "Namaskaram", translation: "Hello / Greetings", script: "നമസ്കാരം" },
    { phrase: "Nanni", translation: "Thank you", script: "നന്നി" },
    { phrase: "Evide?", translation: "Where?", script: "എവിടെ?" },
    { phrase: "Enthaanu vila?", translation: "What is the price?", script: "എന്താണ് വില?" },
    { phrase: "Nalla irikkunu!", translation: "It's good!", script: "നല്ല ഇരിക്കുന്നു!" },
  ],
  bengali: [
    { phrase: "Nomoshkar", translation: "Hello", script: "নমস্কার" },
    { phrase: "Dhonnobad", translation: "Thank you", script: "ধন্যবাদ" },
    { phrase: "Koto?", translation: "How much?", script: "কত?" },
    { phrase: "Kothay?", translation: "Where?", script: "কোথায়?" },
    { phrase: "Khub bhalo!", translation: "Very good!", script: "খুব ভালো!" },
  ],
  marathi: [
    { phrase: "Namaskar", translation: "Hello / Greetings" },
    { phrase: "Dhanyawad", translation: "Thank you" },
    { phrase: "Kiti?", translation: "How much?" },
    { phrase: "Kuthe aahe?", translation: "Where is it?" },
    { phrase: "Chhan aahe!", translation: "It's nice!" },
  ],
  rajasthani: [
    { phrase: "Khamma ghani", translation: "Greetings / Blessings" },
    { phrase: "Saa ji dhanywad", translation: "Thank you" },
    { phrase: "Kitne ko?", translation: "How much is it?" },
    { phrase: "Kahan hai?", translation: "Where is it?" },
    { phrase: "Bahut sunder!", translation: "Very beautiful!" },
  ],
  french: [
    { phrase: "Bonjour", translation: "Hello / Good morning" },
    { phrase: "Merci beaucoup", translation: "Thank you very much" },
    { phrase: "S'il vous plaît", translation: "Please" },
    { phrase: "C'est combien?", translation: "How much is it?" },
    { phrase: "Où est-ce?", translation: "Where is it?" },
  ],
  italian: [
    { phrase: "Buongiorno", translation: "Good morning" },
    { phrase: "Grazie mille", translation: "Thank you very much" },
    { phrase: "Per favore", translation: "Please" },
    { phrase: "Quanto costa?", translation: "How much is it?" },
    { phrase: "Dov'è?", translation: "Where is it?" },
  ],
  german: [
    { phrase: "Guten Morgen", translation: "Good morning" },
    { phrase: "Danke sehr", translation: "Thank you very much" },
    { phrase: "Bitte", translation: "Please" },
    { phrase: "Was kostet das?", translation: "How much is it?" },
    { phrase: "Wo ist es?", translation: "Where is it?" },
  ],
  portuguese: [
    { phrase: "Bom dia", translation: "Good morning" },
    { phrase: "Obrigado/Obrigada", translation: "Thank you" },
    { phrase: "Por favor", translation: "Please" },
    { phrase: "Quanto custa?", translation: "How much is it?" },
    { phrase: "Onde fica?", translation: "Where is it?" },
  ],
  turkish: [
    { phrase: "Merhaba", translation: "Hello" },
    { phrase: "Teşekkür ederim", translation: "Thank you" },
    { phrase: "Lütfen", translation: "Please" },
    { phrase: "Ne kadar?", translation: "How much?" },
    { phrase: "Nerede?", translation: "Where?" },
  ],
  thai: [
    { phrase: "Sawasdee krap/ka", translation: "Hello", script: "สวัสดีครับ/ค่ะ" },
    { phrase: "Khob khun", translation: "Thank you", script: "ขอบคุณ" },
    { phrase: "Tao rai?", translation: "How much?", script: "เท่าไหร่?" },
    { phrase: "Aroi mak!", translation: "Very delicious!", script: "อร่อยมาก!" },
    { phrase: "Yuu thi nai?", translation: "Where is it?", script: "อยู่ที่ไหน?" },
  ],
  korean: [
    { phrase: "Annyeonghaseyo", translation: "Hello", script: "안녕하세요" },
    { phrase: "Gamsahamnida", translation: "Thank you", script: "감사합니다" },
    { phrase: "Eolmayeyo?", translation: "How much is it?", script: "얼마예요?" },
    { phrase: "Eodi isseoyo?", translation: "Where is it?", script: "어디 있어요?" },
    { phrase: "Masisseoyo!", translation: "Delicious!", script: "맛있어요!" },
  ],
  mandarin: [
    { phrase: "Nǐ hǎo", translation: "Hello", script: "你好" },
    { phrase: "Xièxie", translation: "Thank you", script: "谢谢" },
    { phrase: "Duōshǎo qián?", translation: "How much?", script: "多少钱？" },
    { phrase: "Zài nǎlǐ?", translation: "Where is it?", script: "在哪里？" },
    { phrase: "Hǎo chī!", translation: "Delicious!", script: "好吃！" },
  ],
  greek: [
    { phrase: "Yiasas", translation: "Hello / Cheers", script: "Γειάσας" },
    { phrase: "Efcharistó", translation: "Thank you", script: "Ευχαριστώ" },
    { phrase: "Póso káni?", translation: "How much is it?", script: "Πόσο κάνει;" },
    { phrase: "Pού eínai?", translation: "Where is it?", script: "Πού είναι;" },
    { phrase: "Polý óraio!", translation: "Very beautiful!", script: "Πολύ ωραίο!" },
  ],
  swahili: [
    { phrase: "Habari", translation: "Hello / How are you?" },
    { phrase: "Asante sana", translation: "Thank you very much" },
    { phrase: "Bei gani?", translation: "What is the price?" },
    { phrase: "Iko wapi?", translation: "Where is it?" },
    { phrase: "Nzuri sana!", translation: "Very good!" },
  ],
};

// ── City → language mapping ──────────────────────────────────────────────────
const phraseMap: Record<string, { phrase: string; translation: string; script?: string }[]> = {
  // Japan
  tokyo: PHRASES_BY_LANGUAGE.japanese,
  osaka: PHRASES_BY_LANGUAGE.japanese,
  kyoto: PHRASES_BY_LANGUAGE.japanese,
  // Spain (Catalan-first for Barcelona)
  barcelona: PHRASES_BY_LANGUAGE.catalan,
  madrid: PHRASES_BY_LANGUAGE.spanish,
  seville: PHRASES_BY_LANGUAGE.spanish,
  // Morocco
  marrakech: PHRASES_BY_LANGUAGE.arabic,
  casablanca: PHRASES_BY_LANGUAGE.arabic,
  fes: PHRASES_BY_LANGUAGE.arabic,
  // India – Hindi belt
  mumbai: PHRASES_BY_LANGUAGE.marathi,
  pune: PHRASES_BY_LANGUAGE.marathi,
  "new-delhi": PHRASES_BY_LANGUAGE.hindi,
  delhi: PHRASES_BY_LANGUAGE.hindi,
  agra: PHRASES_BY_LANGUAGE.hindi,
  varanasi: PHRASES_BY_LANGUAGE.hindi,
  lucknow: PHRASES_BY_LANGUAGE.hindi,
  // India – Rajasthan
  jaipur: PHRASES_BY_LANGUAGE.rajasthani,
  udaipur: PHRASES_BY_LANGUAGE.rajasthani,
  jodhpur: PHRASES_BY_LANGUAGE.rajasthani,
  // India – Karnataka (Kannada)
  bengaluru: PHRASES_BY_LANGUAGE.kannada,
  bangalore: PHRASES_BY_LANGUAGE.kannada,
  mysuru: PHRASES_BY_LANGUAGE.kannada,
  mysore: PHRASES_BY_LANGUAGE.kannada,
  mangalore: PHRASES_BY_LANGUAGE.kannada,
  // India – Tamil Nadu (Tamil)
  chennai: PHRASES_BY_LANGUAGE.tamil,
  "madurai": PHRASES_BY_LANGUAGE.tamil,
  coimbatore: PHRASES_BY_LANGUAGE.tamil,
  ooty: PHRASES_BY_LANGUAGE.tamil,
  pondicherry: PHRASES_BY_LANGUAGE.tamil,
  // India – Kerala (Malayalam)
  kochi: PHRASES_BY_LANGUAGE.malayalam,
  thiruvananthapuram: PHRASES_BY_LANGUAGE.malayalam,
  kozhikode: PHRASES_BY_LANGUAGE.malayalam,
  munnar: PHRASES_BY_LANGUAGE.malayalam,
  // India – Telangana / AP (Telugu)
  hyderabad: PHRASES_BY_LANGUAGE.telugu,
  secunderabad: PHRASES_BY_LANGUAGE.telugu,
  visakhapatnam: PHRASES_BY_LANGUAGE.telugu,
  vijayawada: PHRASES_BY_LANGUAGE.telugu,
  warangal: PHRASES_BY_LANGUAGE.telugu,
  tirupati: PHRASES_BY_LANGUAGE.telugu,
  // India – West Bengal (Bengali)
  kolkata: PHRASES_BY_LANGUAGE.bengali,
  // France
  paris: PHRASES_BY_LANGUAGE.french,
  lyon: PHRASES_BY_LANGUAGE.french,
  nice: PHRASES_BY_LANGUAGE.french,
  // Italy
  rome: PHRASES_BY_LANGUAGE.italian,
  florence: PHRASES_BY_LANGUAGE.italian,
  venice: PHRASES_BY_LANGUAGE.italian,
  milan: PHRASES_BY_LANGUAGE.italian,
  // Germany
  berlin: PHRASES_BY_LANGUAGE.german,
  munich: PHRASES_BY_LANGUAGE.german,
  hamburg: PHRASES_BY_LANGUAGE.german,
  // Portugal / Brazil
  lisbon: PHRASES_BY_LANGUAGE.portuguese,
  porto: PHRASES_BY_LANGUAGE.portuguese,
  "são paulo": PHRASES_BY_LANGUAGE.portuguese,
  // Turkey
  istanbul: PHRASES_BY_LANGUAGE.turkish,
  // Thailand
  bangkok: PHRASES_BY_LANGUAGE.thai,
  "chiang mai": PHRASES_BY_LANGUAGE.thai,
  // South Korea
  seoul: PHRASES_BY_LANGUAGE.korean,
  busan: PHRASES_BY_LANGUAGE.korean,
  // China
  beijing: PHRASES_BY_LANGUAGE.mandarin,
  shanghai: PHRASES_BY_LANGUAGE.mandarin,
  // Greece
  athens: PHRASES_BY_LANGUAGE.greek,
  santorini: PHRASES_BY_LANGUAGE.greek,
  // Africa
  nairobi: PHRASES_BY_LANGUAGE.swahili,
  mombasa: PHRASES_BY_LANGUAGE.swahili,
};

/** Detect language from city name or slug for any global city */
function detectLanguage(citySlug: string, cityName: string): string {
  const slug = citySlug.toLowerCase();
  const name = cityName.toLowerCase();

  // Telugu states
  if (/hyderabad|secunderabad|warangal|karimnagar|nizamabad|visakha|vijayawada|tirupati|kurnool|nellore|guntur|rajahmundry/.test(slug + " " + name)) return "telugu";
  // Tamil
  if (/chennai|madurai|coimbatore|ooty|pondicherry|trichy|tiruchirappalli|salem|vellore|tirunelveli|erode/.test(slug + " " + name)) return "tamil";
  // Kannada
  if (/bengaluru|bangalore|mysuru|mysore|mangalore|hubli|dharwad|belagavi|belgaum/.test(slug + " " + name)) return "kannada";
  // Malayalam
  if (/kochi|thiruvananthapuram|kozhikode|munnar|thrissur|alappuzha|alleppey|kannur|kollam/.test(slug + " " + name)) return "malayalam";
  // Marathi
  if (/mumbai|pune|nagpur|nashik|aurangabad|solapur/.test(slug + " " + name)) return "marathi";
  // Bengali
  if (/kolkata|calcutta|siliguri|darjeeling/.test(slug + " " + name)) return "bengali";
  // Rajasthani
  if (/jaipur|udaipur|jodhpur|jaisalmer|bikaner|ajmer/.test(slug + " " + name)) return "rajasthani";
  // Japan
  if (/tokyo|osaka|kyoto|hiroshima|nara|sapporo|fukuoka/.test(slug + " " + name)) return "japanese";
  // Korea
  if (/seoul|busan|incheon|daejeon|gwangju/.test(slug + " " + name)) return "korean";
  // China
  if (/beijing|shanghai|guangzhou|shenzhen|chengdu|hangzhou|xi.an/.test(slug + " " + name)) return "mandarin";
  // Thailand
  if (/bangkok|chiang|phuket|pattaya/.test(slug + " " + name)) return "thai";
  // Arabic countries
  if (/marrakech|casablanca|cairo|dubai|abu dhabi|amman|riyadh|beirut|doha|muscat|kuwait|rabat|tunis|algiers/.test(slug + " " + name)) return "arabic";
  // French
  if (/paris|lyon|marseille|bordeaux|nice|toulouse|strasbourg/.test(slug + " " + name)) return "french";
  // Italian
  if (/rome|roma|florence|firenze|venice|venezia|milan|milano|naples|napoli/.test(slug + " " + name)) return "italian";
  // Spanish
  if (/madrid|sevilla|seville|valencia|bilbao|granada|malaga/.test(slug + " " + name)) return "spanish";
  // Catalan (Barcelona)
  if (/barcelona/.test(slug + " " + name)) return "catalan";
  // German
  if (/berlin|munich|münchen|hamburg|frankfurt|cologne|düsseldorf/.test(slug + " " + name)) return "german";
  // Portuguese
  if (/lisbon|porto|brazil|são paulo|rio de janeiro|sao paulo/.test(slug + " " + name)) return "portuguese";
  // Turkish
  if (/istanbul|ankara|izmir|antalya|cappadocia/.test(slug + " " + name)) return "turkish";
  // Greek
  if (/athens|santorini|thessaloniki|mykonos|crete|rhodes/.test(slug + " " + name)) return "greek";
  // Swahili
  if (/nairobi|mombasa|dar es salaam|kampala|zanzibar/.test(slug + " " + name)) return "swahili";
  // Default fallback → Hindi (widest Indian coverage)
  return "hindi";
}

export function getLocalPhrasesForCity(citySlug: string, cityName?: string) {
  // Direct slug match first
  if (phraseMap[citySlug]) return phraseMap[citySlug];

  // Name-based match
  const nameKey = (cityName || "").toLowerCase().trim();
  if (nameKey && phraseMap[nameKey]) return phraseMap[nameKey];

  // Detect language from name/slug patterns
  const lang = detectLanguage(citySlug, cityName || citySlug);
  return PHRASES_BY_LANGUAGE[lang] || PHRASES_BY_LANGUAGE.hindi;
}


export function buildCatalogPreviewPlaces(
  city: CityCatalogEntry,
  options?: { count?: number; idPrefix?: string },
) {
  const count = options?.count ?? 3;
  const idPrefix = options?.idPrefix ?? `catalog-${city.slug}`;
  const categories: Category[] = ["HIDDEN_GEM", "LOCAL_FOOD", "VIEWPOINT"];
  const costRanges = ["Free", "₹500–₹1,500", "₹1,500–₹3,000"];

  return Array.from({ length: count }, (_, index) => {
    const neighborhood = city.neighborhoods[index % city.neighborhoods.length];
    const fragment = city.titleFragments[index % city.titleFragments.length];
    const category = categories[index % categories.length];

    return {
      id: `${idPrefix}-${index + 1}`,
      title: `${neighborhood} ${fragment}`,
      description: `A community-loved ${fragment.toLowerCase()} in ${neighborhood}, built for travelers who want a more lived-in read of ${city.name}.`,
      submitterTip: `Start with the ${neighborhood} lane locals actually use, then stay long enough for the pace to shift around you.`,
      city: city.name,
      citySlug: city.slug,
      neighborhood,
      lat: Number((city.lat + index * 0.006).toFixed(6)),
      lng: Number((city.lng + index * 0.006).toFixed(6)),
      category,
      tags: [slugify(neighborhood), slugify(fragment.split(" ")[0]), slugify(city.country)],
      openingHours: null,
      costRange: normalizeCostLabel(costRanges[index % costRanges.length]),
      images: [catalogImageBank[(city.slug.length + index) % catalogImageBank.length]],
      isFeatured: index === 0,
    };
  });
}
