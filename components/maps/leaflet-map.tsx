"use client";

import { useEffect, useRef } from "react";
import type L from "leaflet";

type MarkerItem = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  href?: string;
  description?: string;
};

export function LeafletMap({
  markers,
  height = 480,
  useClusters = false,
  selectedId,
  showRoute = false,
}: {
  markers: MarkerItem[];
  height?: number;
  useClusters?: boolean;
  selectedId?: string;
  showRoute?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);

  function buildDecorativeRoutePath(points: MarkerItem[]) {
    if (points.length < 2) {
      return points.map((point) => [point.lat, point.lng] as [number, number]);
    }

    const curvedPoints: Array<[number, number]> = [];

    points.forEach((point, index) => {
      const current: [number, number] = [point.lat, point.lng];
      const next = points[index + 1];

      curvedPoints.push(current);

      if (!next) {
        return;
      }

      const dx = next.lng - point.lng;
      const dy = next.lat - point.lat;
      const distance = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const bend = Math.min(0.012, distance * 0.18);
      const direction = index % 2 === 0 ? 1 : -1;
      const controlLat = Number(((point.lat + next.lat) / 2 + (dx / distance) * bend * direction).toFixed(6));
      const controlLng = Number(((point.lng + next.lng) / 2 - (dy / distance) * bend * direction).toFixed(6));

      for (let step = 1; step <= 6; step += 1) {
        const t = step / 7;
        const oneMinusT = 1 - t;
        const lat = oneMinusT * oneMinusT * point.lat + 2 * oneMinusT * t * controlLat + t * t * next.lat;
        const lng = oneMinusT * oneMinusT * point.lng + 2 * oneMinusT * t * controlLng + t * t * next.lng;
        curvedPoints.push([Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
      }
    });

    return curvedPoints;
  }

  useEffect(() => {
    let cancelled = false;

    async function setupMap() {
      if (!containerRef.current || mapRef.current) {
        return;
      }

      const leaflet = await import("leaflet");
      await import("leaflet.markercluster");

      if (cancelled || !containerRef.current || mapRef.current) {
        return;
      }

      leafletRef.current = leaflet;
      mapRef.current = leaflet.map(containerRef.current, {
        zoomControl: false,
      }).setView([markers[0]?.lat ?? 35.6762, markers[0]?.lng ?? 139.6503], 12);

      leaflet
        .tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(mapRef.current);

      leaflet.control.zoom({ position: "bottomright" }).addTo(mapRef.current);
    }

    void setupMap();

    return () => {
      cancelled = true;
    };
  }, [markers]);

  useEffect(() => {
    let cancelled = false;

    async function syncMarkers() {
      const leaflet = leafletRef.current ?? (await import("leaflet"));

      if (cancelled || !mapRef.current) {
        return;
      }

      leafletRef.current = leaflet;
      layerRef.current?.remove();

      const markerLayer = useClusters
        ? ((leaflet as typeof leaflet & { markerClusterGroup: () => L.LayerGroup }).markerClusterGroup?.() ?? leaflet.layerGroup())
        : leaflet.layerGroup();

      const markerInstances: Array<{ id: string; instance: L.Marker }> = [];

      markers.forEach((marker, index) => {
        const isActive = marker.id === selectedId;

        const icon = leaflet.divIcon({
          className: "tripsync-marker",
          html: `<div style="
            width: ${isActive ? 26 : 18}px;
            height: ${isActive ? 26 : 18}px;
            background: ${isActive ? "#F59E0B" : "#1B4332"};
            border: 3px solid #FDF6EC;
            border-radius: 9999px;
            box-shadow: 0 10px 25px rgba(27, 67, 50, 0.22);
          "></div>`,
          iconAnchor: [isActive ? 13 : 9, isActive ? 13 : 9],
        });

        const markerInstance = leaflet
          .marker([marker.lat, marker.lng], { icon })
          .bindPopup(
            `<div style="font-family:Arial,sans-serif;min-width:220px;">
              <span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:9999px;background:#1B4332;color:#FDF6EC;font-size:12px;font-weight:700;margin-bottom:8px;">${index + 1}</span>
              <strong style="display:block;margin-bottom:4px;color:#1B4332;">${marker.title}</strong>
              <p style="margin:0 0 8px;color:#374151;font-size:13px;">${marker.description ?? "Community-verified TripSync spot"}</p>
              ${marker.href ? `<a href="${marker.href}" style="color:#1B4332;font-weight:700;">View details</a>` : ""}
            </div>`,
          )
          .addTo(markerLayer);

        markerInstances.push({ id: marker.id, instance: markerInstance });
      });

      if (showRoute && markers.length > 1) {
        const routePath = buildDecorativeRoutePath(markers);

        leaflet
          .polyline(routePath, {
            color: "#1B4332",
            opacity: 0.12,
            weight: 18,
            lineCap: "round",
            lineJoin: "round",
            interactive: false,
          })
          .addTo(markerLayer);

        leaflet
          .polyline(routePath, {
            color: "#F59E0B",
            opacity: 0.18,
            weight: 10,
            lineCap: "round",
            lineJoin: "round",
            interactive: false,
          })
          .addTo(markerLayer);

        leaflet
          .polyline(routePath, {
            color: selectedId ? "#F59E0B" : "#1B4332",
            opacity: 0.95,
            weight: selectedId ? 4.5 : 4,
            lineCap: "round",
            lineJoin: "round",
            className: "tripsync-route-line",
            interactive: false,
          })
          .addTo(markerLayer);

        leaflet
          .polyline(routePath, {
            color: "#FDF6EC",
            opacity: 0.95,
            weight: 1.8,
            dashArray: "1 14",
            lineCap: "round",
            lineJoin: "round",
            className: "tripsync-route-dots",
            interactive: false,
          })
          .addTo(markerLayer);
      }

      markerLayer.addTo(mapRef.current);
      layerRef.current = markerLayer;

      if (markers.length > 1) {
        const bounds = leaflet.latLngBounds(markers.map((marker) => [marker.lat, marker.lng] as [number, number]));
        mapRef.current.fitBounds(bounds.pad(0.18));
      }

      if (selectedId) {
        markerInstances.find((marker) => marker.id === selectedId)?.instance.openPopup();
      }
    }

    void syncMarkers();

    return () => {
      cancelled = true;
      layerRef.current?.remove();
    };
  }, [markers, selectedId, showRoute, useClusters]);

  return <div className="overflow-hidden rounded-[28px] border border-tripsync-forest/10 shadow-soft" ref={containerRef} style={{ height }} />;
}
