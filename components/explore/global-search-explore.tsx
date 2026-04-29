"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type L from "leaflet";
import {
  Search,
  MapPin,
  X,
  Loader2,
  Hotel,
  TrainFront,
  PlaneTakeoff,
  Landmark,
  Coffee,
  TreePine,
  Building2,
  Globe,
  ExternalLink,
  Navigation,
  Sparkles,
} from "lucide-react";
import { NearbyTravelOptions } from "@/components/travel/nearby-travel-options";
import { buildQueryString, slugify } from "@/lib/utils";

type SearchResult = {
  id: string;
  name: string;
  subtitle: string;
  lat: number;
  lng: number;
  type: string;
  category: string;
  country: string;
  city: string;
  importance: number;
  boundingBox?: number[];
  href?: string;
  source?: "tripsync" | "global";
};

type TripSyncPlace = {
  id: string;
  title: string;
  description: string;
  city: string;
  lat: number;
  lng: number;
  category: string;
  images: string[];
};

type NearbyTSPlace = {
  id: string;
  title: string;
  description: string;
  href: string;
  lat: number;
  lng: number;
  distKm: number;
};

// Haversine distance in km
function distKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function categoryIcon(category: string, type: string) {
  if (type === "tripsync-place" || category === "HIDDEN_GEM" || category === "TRIPSYNC_CITY") {
    return <Sparkles className="h-4 w-4" />;
  }
  if (category === "LOCAL_FOOD") return <Coffee className="h-4 w-4" />;
  if (category === "NATURE") return <TreePine className="h-4 w-4" />;
  if (category === "ARCHITECTURE" || category === "VIEWPOINT") return <Landmark className="h-4 w-4" />;
  if (category === "tourism" || type === "hotel") return <Hotel className="h-4 w-4" />;
  if (category === "railway" || type === "station") return <TrainFront className="h-4 w-4" />;
  if (category === "aeroway") return <PlaneTakeoff className="h-4 w-4" />;
  if (category === "amenity" && type === "cafe") return <Coffee className="h-4 w-4" />;
  if (category === "natural" || type === "park") return <TreePine className="h-4 w-4" />;
  if (category === "historic" || type === "monument") return <Landmark className="h-4 w-4" />;
  if (category === "building") return <Building2 className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

function useDebounce<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

// ─── Dynamic Leaflet Map ─────────────────────────────────────────────────────
function DynamicMap({
  center,
  zoom,
  boundingBox,
  markers,
  osmMarker,
  onMapClick,
}: {
  center: [number, number];
  zoom: number;
  boundingBox?: number[];
  markers: Array<{ id: string; title: string; lat: number; lng: number; description: string; href?: string }>;
  osmMarker?: { lat: number; lng: number; name: string } | null;
  onMapClick?: (lat: number, lng: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      await import("leaflet.markercluster");
      if (cancelled || !containerRef.current || mapRef.current) return;
      leafletRef.current = L;
      const map = L.map(containerRef.current, { zoomControl: false }).setView(center, zoom);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a>',
        maxZoom: 19,
      }).addTo(map);
      L.control.zoom({ position: "bottomright" }).addTo(map);
      if (onMapClick) map.on("click", (e: L.LeafletMouseEvent) => onMapClick(e.latlng.lat, e.latlng.lng));
      mapRef.current = map;
    }
    void init();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly/fit to new position
  useEffect(() => {
    if (!mapRef.current) return;
    if (boundingBox?.length === 4) {
      const [south, north, west, east] = boundingBox;
      mapRef.current.fitBounds([[south, west], [north, east]], { padding: [30, 30], maxZoom: 15 });
    } else {
      mapRef.current.flyTo(center, zoom, { animate: true, duration: 1 });
    }
  }, [center, zoom, boundingBox]);

  // Sync markers
  useEffect(() => {
    async function sync() {
      const L = leafletRef.current ?? await import("leaflet");
      leafletRef.current = L;
      if (!mapRef.current) return;
      layerRef.current?.remove();
      const layer = ((L as any).markerClusterGroup?.() ?? L.layerGroup()) as L.LayerGroup;

      markers.forEach((m, i) => {
        const icon = L.divIcon({
          className: "ts-marker",
          html: `<div style="width:18px;height:18px;background:#1B4332;border:3px solid #FDF6EC;border-radius:9999px;box-shadow:0 4px 12px rgba(27,67,50,.3)"></div>`,
          iconAnchor: [9, 9],
        });
        const popup = `<div style="font-family:sans-serif;min-width:180px">
          <span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:9999px;background:#1B4332;color:#FDF6EC;font-size:10px;font-weight:700;margin-bottom:4px">${i + 1}</span>
          <strong style="display:block;color:#1B4332;margin-bottom:3px;font-size:13px">${m.title}</strong>
          <p style="margin:0 0 6px;color:#6B7280;font-size:11px;line-height:1.4">${m.description}</p>
          ${m.href ? `<a href="${m.href}" style="color:#1B4332;font-weight:700;font-size:12px">View →</a>` : ""}
        </div>`;
        L.marker([m.lat, m.lng], { icon }).bindPopup(popup).addTo(layer);
      });

      if (osmMarker) {
        const pin = L.divIcon({
          className: "osm-pin",
          html: `<div style="width:24px;height:24px;background:#F59E0B;border:3px solid #FDF6EC;border-radius:9999px;box-shadow:0 6px 16px rgba(245,158,11,.45)"></div>`,
          iconAnchor: [12, 12],
        });
        L.marker([osmMarker.lat, osmMarker.lng], { icon: pin })
          .bindPopup(`<strong style="color:#1B4332;font-size:13px">${osmMarker.name}</strong>`)
          .addTo(layer)
          .openPopup();
      }

      layer.addTo(mapRef.current!);
      layerRef.current = layer;
    }
    void sync();
    return () => { layerRef.current?.remove(); };
  }, [markers, osmMarker]);

  return (
    <div
      className="h-full w-full overflow-hidden rounded-[28px] border border-tripsync-forest/10 shadow-soft"
      ref={containerRef}
    />
  );
}

// ─── Main GlobalSearchExplore ─────────────────────────────────────────────────
export function GlobalSearchExplore({ initialPlaces }: { initialPlaces: TripSyncPlace[] }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [clickedCoords, setClickedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Active location
  const activeLat = selected?.lat ?? clickedCoords?.lat;
  const activeLng = selected?.lng ?? clickedCoords?.lng;
  const activeLabel = selected?.name ?? (clickedCoords ? `${clickedCoords.lat.toFixed(4)}, ${clickedCoords.lng.toFixed(4)}` : "");
  const activeCity = selected?.city || selected?.name || "this location";
  const itineraryHref =
    activeLat != null && activeLng != null
      ? `/itinerary/generate?${buildQueryString({
          city: selected?.name || activeLabel || activeCity,
          slug: slugify(selected?.city || selected?.name || activeCity),
          lat: String(activeLat),
          lng: String(activeLng),
          startStep: "2",
        })}`
      : "/itinerary/generate";

  // Map center & zoom
  const mapCenter: [number, number] = activeLat != null && activeLng != null
    ? [activeLat, activeLng]
    : [20, 0];
  const mapZoom = activeLat != null ? 12 : 2;

  // Fetch global suggestions
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setLoading(true);
    fetch(`/api/global-search?q=${encodeURIComponent(debouncedQuery)}&limit=24`)
      .then(r => r.json())
      .then(d => { setSuggestions(d.results || []); setShowDropdown(true); })
      .catch(() => setSuggestions([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleSelect = useCallback((result: SearchResult) => {
    setSelected(result);
    setQuery(result.name);
    setShowDropdown(false);
    setClickedCoords(null);
    inputRef.current?.blur();
  }, []);

  const handleClear = useCallback(() => {
    setQuery(""); setSelected(null); setSuggestions([]);
    setShowDropdown(false); setClickedCoords(null);
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setClickedCoords({ lat, lng });
    setSelected(null);
    setQuery("");
  }, []);

  // Find TripSync places sorted by distance — always show nearest 5
  const nearbyTSPlaces: NearbyTSPlace[] = activeLat != null && activeLng != null
    ? initialPlaces
        .map(p => ({
          id: p.id,
          title: p.title,
          description: p.description,
          href: `/place/${p.id}`,
          lat: p.lat,
          lng: p.lng,
          distKm: distKm(activeLat, activeLng, p.lat, p.lng),
        }))
        .sort((a, b) => a.distKm - b.distKm)
        .slice(0, 5)
    : [];

  // Markers for map: show closest 10 tripsync places  
  const mapMarkers = activeLat != null && activeLng != null
    ? initialPlaces
        .map(p => ({ ...p, dist: distKm(activeLat, activeLng, p.lat, p.lng) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 10)
        .map(p => ({ id: p.id, title: p.title, lat: p.lat, lng: p.lng, description: p.description, href: `/place/${p.id}` }))
    : initialPlaces.slice(0, 20).map(p => ({ id: p.id, title: p.title, lat: p.lat, lng: p.lng, description: p.description, href: `/place/${p.id}` }));

  return (
    <div className="flex flex-col gap-6">
      {/* Search input */}
      <div className="relative z-30">
        <div className="flex items-center gap-3 rounded-[24px] border border-tripsync-forest/15 bg-white px-4 py-3 shadow-soft transition-all focus-within:border-tripsync-forest/40 focus-within:shadow-md">
          {loading
            ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-tripsync-forest/50" />
            : <Search className="h-5 w-5 shrink-0 text-tripsync-forest/50" />}
          <input
            autoComplete="off"
            className="flex-1 bg-transparent text-[15px] text-tripsync-forest placeholder:text-muted-foreground outline-none"
            onChange={e => { setQuery(e.target.value); setSelected(null); }}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Search any city, landmark, hotel, or place anywhere in the world…"
            ref={inputRef}
            value={query}
          />
          {query && (
            <button className="rounded-full p-1 hover:bg-tripsync-forest/5" onClick={handleClear}>
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-[20px] border border-tripsync-forest/10 bg-white shadow-xl">
            {suggestions.map(s => (
              <button
                className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-tripsync-forest/5 first:rounded-t-[20px] last:rounded-b-[20px]"
                key={s.id}
                onClick={() => handleSelect(s)}
              >
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tripsync-forest/10 text-tripsync-forest">
                  {categoryIcon(s.category, s.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-tripsync-forest">{s.name}</p>
                  <div className="flex items-center gap-2">
                    <p className="truncate text-xs text-muted-foreground">{s.subtitle}</p>
                    {s.source === "tripsync" ? (
                      <span className="shrink-0 rounded-full bg-tripsync-amber/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-tripsync-forest">
                        TripSync
                      </span>
                    ) : null}
                  </div>
                </div>
                <MapPin className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
              </button>
            ))}
          </div>
        )}

        {showDropdown && !loading && suggestions.length === 0 && query.length >= 2 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-[20px] border border-tripsync-forest/10 bg-white p-4 shadow-xl">
            <p className="text-sm text-muted-foreground">No results for &ldquo;{query}&rdquo; — try another spelling.</p>
          </div>
        )}
      </div>

      {/* Selected location info bar */}
      {(selected || clickedCoords) && (
        <div className="flex flex-wrap items-center gap-3 rounded-[20px] bg-tripsync-forest/5 px-4 py-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-tripsync-amber/20">
            <Navigation className="h-4 w-4 text-tripsync-forest" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-semibold text-tripsync-forest">{activeLabel}</p>
            {selected?.subtitle ? <p className="text-xs text-muted-foreground">{selected.subtitle}</p> : null}
          </div>
          <a
            className="flex items-center gap-1.5 rounded-full border border-tripsync-forest/20 px-3 py-1.5 text-xs font-medium text-tripsync-forest transition hover:bg-tripsync-forest hover:text-tripsync-ivory"
            href={`https://www.google.com/maps/search/?api=1&query=${activeLat},${activeLng}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <ExternalLink className="h-3 w-3" />
            Google Maps
          </a>
          <a
            className="flex items-center gap-1.5 rounded-full bg-tripsync-forest px-3 py-1.5 text-xs font-medium text-tripsync-ivory transition hover:bg-tripsync-forest/80"
            href={itineraryHref}
          >
            ✨ Generate itinerary
          </a>
        </div>
      )}

      {/* Map + sidebar */}
      <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
        <div style={{ height: 520 }}>
          <DynamicMap
            boundingBox={selected?.boundingBox}
            center={mapCenter}
            markers={mapMarkers}
            onMapClick={handleMapClick}
            osmMarker={selected ? { lat: selected.lat, lng: selected.lng, name: selected.name } : clickedCoords ? { lat: clickedCoords.lat, lng: clickedCoords.lng, name: `${clickedCoords.lat.toFixed(4)}, ${clickedCoords.lng.toFixed(4)}` } : null}
            zoom={mapZoom}
          />
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4" style={{ maxHeight: 520, overflowY: "auto" }}>
          {!selected && !clickedCoords ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-[24px] border border-tripsync-forest/10 bg-white p-8 text-center" style={{ minHeight: 200 }}>
              <Globe className="h-10 w-10 text-tripsync-forest/20" />
              <div>
                <p className="text-sm font-semibold text-tripsync-forest">Search any place globally</p>
                <p className="mt-1 text-xs text-muted-foreground">Type a city, hotel, landmark, or click anywhere on the map</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-[24px] border border-tripsync-forest/10 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                🌿 TripSync spots by distance
              </p>
              {nearbyTSPlaces.map(p => (
                <a
                  className="flex items-start gap-3 rounded-[16px] border border-tripsync-forest/8 p-3 transition hover:border-tripsync-amber/30 hover:bg-tripsync-amber/5"
                  href={p.href}
                  key={p.id}
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-tripsync-amber" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-tripsync-forest">{p.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-tripsync-forest/8 px-2 py-0.5 text-[10px] font-medium text-tripsync-forest">
                    {p.distKm > 1000
                      ? `${(p.distKm / 1000).toFixed(1)}k km`
                      : `${Math.round(p.distKm)} km`}
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Travel options — auto-shown when location is selected */}
      {activeLat != null && activeLng != null && (
        <NearbyTravelOptions city={activeCity} lat={activeLat} lng={activeLng} />
      )}

      <p className="text-center text-xs text-muted-foreground">
        Click anywhere on the map to instantly load travel data for that location ·{" "}
        <a className="underline" href="https://nominatim.openstreetmap.org" rel="noopener noreferrer" target="_blank">
          OpenStreetMap Nominatim
        </a>
      </p>
    </div>
  );
}
