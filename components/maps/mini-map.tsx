"use client";

import { useEffect, useRef } from "react";
import type L from "leaflet";

type Props = {
  lat: number;
  lng: number;
  label: string;
};

export function MiniMap({ lat, lng, label }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Init map once
  useEffect(() => {
    let cancelled = false;
    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, { zoomControl: false, attributionControl: false })
        .setView([lat, lng], 12);

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", { maxZoom: 18 })
        .addTo(map);

      const icon = L.divIcon({
        className: "mini-map-marker",
        html: `<div style="width:18px;height:18px;background:#F59E0B;border:3px solid #FDF6EC;border-radius:9999px;box-shadow:0 4px 12px rgba(245,158,11,.5)"></div>`,
        iconAnchor: [9, 9],
      });

      markerRef.current = L.marker([lat, lng], { icon })
        .bindPopup(`<strong style="color:#1B4332">${label}</strong>`)
        .addTo(map)
        .openPopup();

      mapRef.current = map;
    }
    void init();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fly to new location when lat/lng/label changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo([lat, lng], 12, { animate: true, duration: 0.8 });
    markerRef.current?.setLatLng([lat, lng]).setPopupContent(`<strong style="color:#1B4332">${label}</strong>`).openPopup();
  }, [lat, lng, label]);

  return (
    <div
      className="overflow-hidden rounded-[20px] border border-tripsync-forest/10 shadow-soft"
      ref={containerRef}
      style={{ height: 200 }}
    />
  );
}
