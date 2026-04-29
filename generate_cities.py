import json
import random

cities_data = [
    ("London", "london", "United Kingdom", 51.5074, -0.1278, ["Soho", "Shoreditch", "Camden", "Notting Hill", "Greenwich"], ["Pub Corner", "Vintage Market", "Canal Walk", "Tea Room", "Hidden Mews"]),
    ("Paris", "paris", "France", 48.8566, 2.3522, ["Le Marais", "Montmartre", "Saint-Germain", "Belleville", "Canal Saint-Martin"], ["Bistro Table", "Seine Walk", "Hidden Courtyard", "Bakery Corner", "Artisan Studio"]),
    ("Rome", "rome", "Italy", 41.9028, 12.4964, ["Trastevere", "Testaccio", "Monti", "Prati", "Centro Storico"], ["Piazza Fountain", "Ruins Walk", "Trattoria Table", "Gelato Corner", "Hidden Fresco"]),
    ("New York", "new-york", "United States", 40.7128, -74.0060, ["West Village", "Williamsburg", "Lower East Side", "Harlem", "Astoria"], ["Brownstone Stoop", "Pizza Slice", "Hidden Speakeasy", "Park Bench", "Record Store"]),
    ("Kyoto", "kyoto", "Japan", 35.0116, 135.7681, ["Gion", "Higashiyama", "Arashiyama", "Fushimi", "Nakagyo"], ["Matcha Stand", "Temple Garden", "Bamboo Path", "Hidden Shrine", "Izakaya Counter"]),
    ("Osaka", "osaka", "Japan", 34.6937, 135.5023, ["Dotonbori", "Namba", "Umeda", "Shinsekai", "Tennoji"], ["Takoyaki Stand", "Neon Alley", "Hidden Bar", "Castle Park", "Retro Arcade"]),
    ("Seoul", "seoul", "South Korea", 37.5665, 126.9780, ["Hongdae", "Itaewon", "Gangnam", "Myeongdong", "Bukchon"], ["Hanok Courtyard", "Street Food Stall", "Neon Alley", "Hidden Cafe", "River Park"]),
    ("Bangkok", "bangkok", "Thailand", 13.7563, 100.5018, ["Sukhumvit", "Silom", "Ari", "Thong Lo", "Chinatown"], ["Night Market", "Street Food Cart", "Hidden Temple", "Canal Boat", "Rooftop Bar"]),
    ("Singapore", "singapore", "Singapore", 1.3521, 103.8198, ["Tiong Bahru", "Chinatown", "Little India", "Kampong Glam", "Katong"], ["Hawker Center", "Heritage Shophouse", "Hidden Bar", "Garden Walk", "Coffee Shop"]),
    ("Dubai", "dubai", "United Arab Emirates", 25.2048, 55.2708, ["Downtown", "Dubai Marina", "Deira", "Jumeirah", "Al Fahidi"], ["Desert Dune", "Spice Souk", "Hidden Cafe", "Marina Walk", "Heritage Courtyard"]),
    ("Istanbul", "istanbul", "Turkey", 41.0082, 28.9784, ["Beyoglu", "Kadikoy", "Sultanahmet", "Balat", "Besiktas"], ["Bosphorus View", "Hidden Cistern", "Tea Garden", "Bazaar Alley", "Kebab Stand"]),
    ("Athens", "athens", "Greece", 37.9838, 23.7275, ["Plaka", "Monastiraki", "Koukaki", "Exarcheia", "Kolonaki"], ["Acropolis View", "Taverna Table", "Hidden Ruin", "Cafe Terrace", "Market Stall"]),
    ("Budapest", "budapest", "Hungary", 47.4979, 19.0402, ["District V", "Jewish Quarter", "Buda Castle", "Ujbuda", "Erzsebetvaros"], ["Ruin Bar", "Thermal Bath", "Hidden Courtyard", "Danube Walk", "Cafe Table"]),
    ("Prague", "prague", "Czechia", 50.0755, 14.4378, ["Old Town", "Mala Strana", "Vinohrady", "Zizkov", "Holesovice"], ["Castle View", "Hidden Garden", "Pub Corner", "Cobblestone Lane", "Cafe Table"]),
    ("Vienna", "vienna", "Austria", 48.2082, 16.3738, ["Innere Stadt", "Neubau", "Leopoldstadt", "Mariahilf", "Josefstadt"], ["Coffee House Table", "Palace Garden", "Hidden Courtyard", "Market Stall", "Wine Tavern"]),
    ("Lisbon", "lisbon", "Portugal", 38.7223, -9.1393, ["Alfama", "Bairro Alto", "Principe Real", "Chiado", "Graca"], ["Miradouro View", "Fado Bar", "Hidden Courtyard", "Pastelaria Corner", "Tram Stop"]),
    ("Porto", "porto", "Portugal", 41.1579, -8.6291, ["Ribeira", "Baixa", "Cedofeita", "Vila Nova de Gaia", "Foz"], ["River View", "Wine Cellar", "Hidden Cafe", "Tile Wall", "Market Stall"]),
    ("Madrid", "madrid", "Spain", 40.4168, -3.7038, ["Malasana", "Chueca", "La Latina", "Lavapies", "Salamanca"], ["Tapas Bar", "Plaza Bench", "Hidden Courtyard", "Market Stall", "Cafe Terrace"]),
    ("Amsterdam", "amsterdam", "Netherlands", 52.3676, 4.9041, ["Jordaan", "De Pijp", "Oud-West", "Centrum", "Noord"], ["Canal Walk", "Brown Cafe", "Hidden Courtyard", "Market Stall", "Bike Path"]),
    ("Munich", "munich", "Germany", 48.1351, 11.5820, ["Altstadt", "Schwabing", "Maxvorstadt", "Glockenbach", "Haidhausen"], ["Beer Garden Table", "Palace Garden", "Hidden Courtyard", "Market Stall", "Cafe Terrace"]),
    ("Berlin", "berlin", "Germany", 52.5200, 13.4050, ["Mitte", "Kreuzberg", "Neukolln", "Friedrichshain", "Prenzlauer Berg"], ["Street Art Alley", "Hidden Courtyard", "Club Line", "Park Bench", "Cafe Table"]),
    ("Chicago", "chicago", "United States", 41.8781, -87.6298, ["Wicker Park", "Logan Square", "Lincoln Park", "West Loop", "River North"], ["Lakefront Walk", "Pizza Place", "Hidden Speakeasy", "Park Bench", "Blues Club"]),
    ("Los Angeles", "los-angeles", "United States", 34.0522, -118.2437, ["Silver Lake", "Venice", "Arts District", "Echo Park", "West Hollywood"], ["Beach Walk", "Taco Truck", "Hidden Cafe", "Hike Trail", "Record Store"]),
    ("San Francisco", "san-francisco", "United States", 37.7749, -122.4194, ["Mission", "Castro", "Hayes Valley", "North Beach", "Marina"], ["Bridge View", "Cable Car Stop", "Hidden Park", "Cafe Terrace", "Book Store"]),
    ("Sydney", "sydney", "Australia", -33.8688, 151.2093, ["Surry Hills", "Bondi", "Newtown", "The Rocks", "Paddington"], ["Harbour View", "Beach Walk", "Hidden Cafe", "Pub Corner", "Coastal Trail"]),
    ("Melbourne", "melbourne", "Australia", -37.8136, 144.9631, ["Fitzroy", "St Kilda", "CBD", "Richmond", "South Yarra"], ["Laneway Cafe", "Street Art Alley", "Hidden Bar", "Tram Stop", "Market Stall"]),
    ("Cape Town", "cape-town", "South Africa", -33.9249, 18.4241, ["Bo-Kaap", "Camps Bay", "Woodstock", "Sea Point", "City Bowl"], ["Mountain View", "Beach Walk", "Hidden Cafe", "Market Stall", "Wine Estate"]),
    ("Pune", "pune", "India", 18.5204, 73.8567, ["Koregaon Park", "Viman Nagar", "Kalyani Nagar", "FC Road", "Camp"], ["Cafe Table", "Hidden Bakery", "Street Food Stand", "Park Walk", "Heritage Corner"]),
    ("Hyderabad", "hyderabad", "India", 17.3850, 78.4867, ["Jubilee Hills", "Banjara Hills", "Gachibowli", "Hitec City", "Charminar"], ["Biryani Point", "Lake View", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"]),
    ("Ahmedabad", "ahmedabad", "India", 23.0225, 72.5714, ["Vastrapur", "Prahlad Nagar", "Navrangpura", "Satellite", "Old City"], ["Pol House", "Riverfront Walk", "Hidden Cafe", "Street Food Stand", "Heritage Corner"]),
    ("Surat", "surat", "India", 21.1702, 72.8311, ["Adajan", "Vesu", "Piplod", "Varachha", "City Light"], ["Street Food Stand", "Tapi River Walk", "Hidden Cafe", "Diamond Market", "Heritage Corner"]),
    ("Varanasi", "varanasi", "India", 25.3176, 82.9739, ["Ghats", "Lanka", "Cantonment", "Sigra", "Bhelupur"], ["Ghat Walk", "Hidden Temple", "Chaat Stand", "Ganga View", "Heritage Corner"]),
    ("Agra", "agra", "India", 27.1767, 78.0081, ["Taj Ganj", "Fatehabad Road", "Sikandra", "Dayal Bagh", "Cantonment"], ["Taj View", "Hidden Cafe", "Street Food Stand", "Heritage Walk", "Bazaar Alley"]),
    ("Chandigarh", "chandigarh", "India", 30.7333, 76.7794, ["Sector 17", "Sector 35", "Sector 43", "Sector 22", "Sector 9"], ["Lake Walk", "Garden Pause", "Hidden Cafe", "Street Food Stand", "Heritage Corner"]),
    ("Amritsar", "amritsar", "India", 31.6340, 74.8723, ["Golden Temple Area", "Ranjit Avenue", "Civil Lines", "Putligarh", "Majitha Road"], ["Temple View", "Dhaba Table", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"]),
    ("Udaipur", "udaipur", "India", 24.5854, 73.7125, ["City Palace Area", "Fateh Sagar", "Pichola", "Sukhadia Circle", "Bapu Bazaar"], ["Lake View", "Hidden Cafe", "Palace Balcony", "Heritage Walk", "Bazaar Alley"]),
    ("Jodhpur", "jodhpur", "India", 26.2389, 73.0243, ["Mehrangarh Fort Area", "Clock Tower", "Sardarpura", "Ratanada", "Mandore"], ["Fort View", "Blue City Lane", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"]),
    ("Shimla", "shimla", "India", 31.1048, 77.1734, ["Mall Road", "Ridge", "Jakhoo", "Chhota Shimla", "Sanjauli"], ["Mountain View", "Heritage Walk", "Hidden Cafe", "Pine Trail", "Bazaar Alley"]),
    ("Manali", "manali", "India", 32.2396, 77.1887, ["Old Manali", "Mall Road", "Vashisht", "Aleo", "Prini"], ["River Walk", "Pine Trail", "Hidden Cafe", "Mountain View", "Heritage Corner"]),
    ("Darjeeling", "darjeeling", "India", 27.0360, 88.2627, ["Mall Road", "Chowrasta", "Ghum", "Kurseong", "Kalimpong"], ["Mountain View", "Tea Garden", "Hidden Cafe", "Heritage Walk", "Bazaar Alley"])
]

images = [
    "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1495567720989-cebdbdd97913?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"
]

output = []
for name, slug, country, lat, lng, hoods, frags in cities_data:
    hero = random.choice(images)
    card = random.choice(images)
    
    city_str = f"""  {{
    name: "{name}",
    slug: "{slug}",
    country: "{country}",
    summary: "{name} is a vibrant destination filled with unique neighborhoods, cultural landmarks, and countless hidden gems waiting to be explored.",
    bestTimeToVisit: "Spring and Autumn",
    localTips: ["Venture beyond the main tourist areas.", "Try the local street food and hidden cafes."],
    heroImage: "{hero}",
    cardImage: "{card}",
    lat: {lat},
    lng: {lng},
    neighborhoods: {json.dumps(hoods)},
    titleFragments: {json.dumps(frags)},
  }},"""
    output.append(city_str)

print("\n".join(output))
