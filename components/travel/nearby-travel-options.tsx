"use client";

import { useEffect, useState } from "react";
import {
  Hotel,
  TrainFront,
  PlaneTakeoff,
  Bus,
  Ship,
  MapPin,
  ExternalLink,
  Thermometer,
  Wind,
  Star,
  Loader2,
  AlertCircle,
  SearchX,
  Expand,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type TravelItem = {
  id: string;
  name: string;
  distKm: number;
  mapsUrl: string;
  stars?: number | null;
  website?: string | null;
  phone?: string | null;
  type?: string;
  subtype?: string;
  iata?: string | null;
};

type TravelData = {
  city: string;
  lat: number;
  lng: number;
  weather: { temp: number; feelsLike: number; windspeed: number; code: number } | null;
  searchTier: number;
  hotels: TravelItem[];
  trains: TravelItem[];
  airports: TravelItem[];
  buses: TravelItem[];
  flights: any[];
};

type Tab = "hotels" | "flights" | "trains" | "airports" | "buses";

const RADIUS_LABELS = ["within 5 km", "within 12 km", "within 25 km"];

function weatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌧️";
  if (code <= 99) return "⛈️";
  return "🌤️";
}

function StarRating({ stars }: { stars: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: Math.min(stars, 5) }).map((_, i) => (
        <Star className="h-3 w-3 fill-tripsync-amber text-tripsync-amber" key={i} />
      ))}
    </span>
  );
}

function subtypeLabel(item: TravelItem) {
  if (item.type === "hostel") return "Hostel";
  if (item.type === "guest_house") return "Guest House";
  if (item.type === "motel") return "Motel";
  if (item.type === "apartment") return "Apartment";
  if (item.subtype === "tram_stop") return "Tram";
  if (item.subtype === "subway") return "Metro";
  if (item.subtype === "light_rail") return "Light Rail";
  if (item.subtype === "ferry") return "Ferry";
  return null;
}

function TravelCard({ item, icon }: { item: TravelItem; icon: React.ReactNode }) {
  const label = subtypeLabel(item);
  return (
    <div className="group flex items-start gap-4 rounded-[22px] border border-tripsync-forest/10 bg-white p-4 transition-all hover:border-tripsync-forest/25 hover:shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tripsync-forest/8 text-tripsync-forest">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-tripsync-forest leading-tight">{item.name}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {item.distKm} km
          </span>
          {item.stars ? <StarRating stars={item.stars} /> : null}
          {item.iata ? (
            <span className="rounded-full bg-tripsync-amber/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-tripsync-forest">
              {item.iata}
            </span>
          ) : null}
          {label ? (
            <span className="rounded-full bg-tripsync-forest/10 px-2 py-0.5 text-[10px] font-medium">
              {label}
            </span>
          ) : item.type === "hotel" && item.subtype && item.subtype !== "hotel" ? (
            <span className="rounded-full bg-tripsync-amber/20 px-2 py-0.5 text-[10px] font-medium text-tripsync-forest">
              {item.subtype}
            </span>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2">
        <a
          className="flex h-8 items-center gap-1.5 rounded-full border border-tripsync-forest/15 px-3 text-xs font-medium text-tripsync-forest transition hover:bg-tripsync-forest hover:text-tripsync-ivory"
          href={item.mapsUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          <ExternalLink className="h-3 w-3" />
          Map
        </a>
        {item.website ? (
          <a
            className="flex h-8 items-center gap-1.5 rounded-full bg-tripsync-amber/15 px-3 text-xs font-medium text-tripsync-forest transition hover:bg-tripsync-amber/30"
            href={item.website.startsWith("http") ? item.website : `https://${item.website}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            Book
          </a>
        ) : null}
      </div>
    </div>
  );
}

const TABS: { id: Tab; label: string; icon: React.ReactNode; emoji: string; emptyNote: string }[] = [
  { id: "hotels",   label: "Hotels",       icon: <Hotel className="h-4 w-4" />,       emoji: "🏨", emptyNote: "No accommodation found. Try searching on Booking.com." },
  { id: "flights",  label: "Flights",      icon: <PlaneTakeoff className="h-4 w-4" />, emoji: "✈️", emptyNote: "No direct flight routes found." },
  { id: "trains",   label: "Trains & Rail", icon: <TrainFront className="h-4 w-4" />, emoji: "🚂", emptyNote: "No rail stations found nearby." },
  { id: "airports", label: "Airports",      icon: <PlaneTakeoff className="h-4 w-4" />, emoji: "✈️", emptyNote: "No airports found in the region." },
  { id: "buses",    label: "Bus & Ferry",   icon: <Bus className="h-4 w-4" />,         emoji: "🚌", emptyNote: "No bus stops or ferry terminals found nearby." },
];

type Props = {
  lat?: number;
  lng?: number;
  city: string;
};

export function NearbyTravelOptions({ lat, lng, city }: Props) {
  const [data, setData] = useState<TravelData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("hotels");

  useEffect(() => {
    setLoading(true);
    setError(false);
    setData(null);

    const params = new URLSearchParams({ city });
    if (lat != null && lng != null && !isNaN(lat) && !isNaN(lng)) {
      params.set("lat", String(lat));
      params.set("lng", String(lng));
    }

    fetch(`/api/nearby-travel?${params.toString()}`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => { setError(true); setLoading(false); });
  }, [lat, lng, city]);

  return (
    <div className="space-y-6">
      {/* Weather strip */}
      {data?.weather ? (
        <div className="flex flex-wrap items-center gap-4 rounded-[24px] bg-gradient-to-r from-tripsync-forest/8 to-tripsync-amber/8 px-5 py-4">
          <span className="text-3xl">{weatherIcon(data.weather.code)}</span>
          <div>
            <p className="font-semibold text-tripsync-forest">Live weather · {city}</p>
            <p className="text-xs text-muted-foreground">via Open-Meteo (updated every 30 min)</p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-5">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-tripsync-forest">
              <Thermometer className="h-4 w-4 text-tripsync-amber" />
              {data.weather.temp}°C
              <span className="text-xs font-normal text-muted-foreground">
                (feels {data.weather.feelsLike}°C)
              </span>
            </span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wind className="h-4 w-4" />
              {data.weather.windspeed} km/h
            </span>
          </div>
        </div>
      ) : null}

      {/* Search radius badge */}
      {data && data.searchTier > 1 ? (
        <div className="flex items-center gap-2 rounded-[20px] border border-tripsync-amber/30 bg-tripsync-amber/8 px-4 py-2.5 text-xs text-amber-800">
          <Expand className="h-3.5 w-3.5 shrink-0" />
          <span>
            <strong>Expanded search: </strong>
            results shown {RADIUS_LABELS[data.searchTier - 1] ?? "across a wide area"} to find travel options in this region.
          </span>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="glass-card flex flex-wrap gap-2 p-2">
        {TABS.map((tab) => {
          const count = data ? (data[tab.id]?.length ?? 0) : null;
          return (
            <button
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                activeTab === tab.id ? "bg-tripsync-forest text-tripsync-ivory" : "hover:bg-tripsync-forest/5"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
              {count !== null && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                  activeTab === tab.id ? "bg-white/20 text-white" : "bg-tripsync-forest/10 text-tripsync-forest"
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main card */}
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin text-tripsync-forest/40" />
              <div className="text-center">
                <p className="text-sm font-medium">Finding travel options near {city}…</p>
                <p className="mt-1 text-xs">Searching OpenStreetMap globally</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <AlertCircle className="h-8 w-8 text-tripsync-forest/30" />
              <p className="text-sm">Could not load travel data. Please try again.</p>
            </div>
          ) : (
            <>
              {TABS.map((tab) => {
                if (tab.id !== activeTab) return null;
                const items = data?.[tab.id] ?? [];
                const radius = RADIUS_LABELS[(data?.searchTier ?? 1) - 1] ?? "nearby";

                return (
                  <div className="space-y-5" key={tab.id}>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <h3 className="font-display text-2xl">{tab.label} near {city}</h3>
                      <p className="text-xs text-muted-foreground">
                        {items.length} result{items.length !== 1 ? "s" : ""} · {radius} ·{" "}
                        <a className="underline" href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">
                          © OSM
                        </a>
                      </p>
                    </div>

                    {items.length === 0 ? (
                      <div className="flex flex-col items-center gap-2 rounded-[24px] bg-tripsync-forest/5 py-12 text-center text-muted-foreground">
                        <SearchX className="h-8 w-8 opacity-40" />
                        <p className="text-base">{tab.emoji}</p>
                        <p className="text-sm">{tab.emptyNote}</p>
                        <a
                          className="mt-2 flex items-center gap-1.5 rounded-full border border-tripsync-forest/20 px-4 py-2 text-xs font-medium text-tripsync-forest transition hover:bg-tripsync-forest hover:text-tripsync-ivory"
                          href={`https://www.google.com/maps/search/${encodeURIComponent(tab.id === "hotels" ? "hotels" : tab.id === "trains" ? "train station" : tab.id === "airports" ? "airport" : "bus station")}+near+${encodeURIComponent(city)}`}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Search on Google Maps
                        </a>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        {tab.id === "flights" 
                          ? items.map((flight: any) => (
                              <div className="group flex flex-col gap-3 rounded-[22px] border border-tripsync-forest/10 bg-white p-5 transition-all hover:border-tripsync-forest/25 hover:shadow-sm" key={flight.id}>
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-tripsync-forest/8 text-tripsync-forest">
                                      <PlaneTakeoff className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <p className="font-bold text-tripsync-forest">{flight.fromCode} → {flight.toCode}</p>
                                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{flight.from} to {flight.to}</p>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm font-bold text-tripsync-forest">{flight.price}</p>
                                    <p className="text-[10px] text-muted-foreground">{flight.duration}</p>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between gap-4 border-t border-dashed border-tripsync-forest/10 pt-3">
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <SearchX className="h-3 w-3" />
                                    <span>Real-time on Google</span>
                                  </div>
                                  <a href={flight.url} target="_blank" rel="noopener noreferrer" className="flex h-8 items-center gap-1.5 rounded-full bg-tripsync-amber/15 px-4 text-xs font-bold text-tripsync-forest transition hover:bg-tripsync-amber/30">
                                    Check Flights
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                </div>
                              </div>
                            ))
                          : items.map((item) => (
                              <TravelCard
                                icon={
                                  tab.id === "hotels" ? <Hotel className="h-5 w-5" /> :
                                  tab.id === "trains" ? <TrainFront className="h-5 w-5" /> :
                                  tab.id === "airports" ? <PlaneTakeoff className="h-5 w-5" /> :
                                  item.subtype === "ferry" ? <Ship className="h-5 w-5" /> :
                                  <Bus className="h-5 w-5" />
                                }
                                item={item}
                                key={item.id}
                              />
                            ))
                        }
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        Location data ©{" "}
        <a className="underline" href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">
          OpenStreetMap
        </a>{" "}
        contributors · Weather by{" "}
        <a className="underline" href="https://open-meteo.com" rel="noopener noreferrer" target="_blank">
          Open-Meteo
        </a>
      </p>
    </div>
  );
}
