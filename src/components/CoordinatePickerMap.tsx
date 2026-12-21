"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

/**
 * Interactive map picker for admin registration & update forms.
 * Clicking/tapping anywhere moves the tree pin and updates lat/lng fields.
 */
export interface PickerKnownPoint {
  lat: number;
  lng: number;
  kind: "passport" | "osm";
  label: string;
}

export default function CoordinatePickerMap({
  latitude,
  longitude,
  onChange,
  knownPoints,
}: {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
  /** Trees already known near the pin (drawn as small dots so volunteers can avoid duplicates). */
  knownPoints?: PickerKnownPoint[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const knownLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: 16,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: "",
      html: `<div style="width:28px;height:28px;border-radius:999px;background:#b85c38;border:3px solid #fbf7f0;box-shadow:0 2px 8px rgba(30,70,54,0.35);"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([latitude, longitude], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLatLng();
      onChange(Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6)));
    });

    map.on("click", (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      onChange(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
    });

    knownLayerRef.current = L.layerGroup().addTo(map);
    marker.setZIndexOffset(1000);

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      knownLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep marker synced if user types coordinates or taps "Use my location"
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const current = markerRef.current.getLatLng();
    if (
      Math.abs(current.lat - latitude) > 0.00001 ||
      Math.abs(current.lng - longitude) > 0.00001
    ) {
      markerRef.current.setLatLng([latitude, longitude]);
      mapRef.current.panTo([latitude, longitude]);
    }
  }, [latitude, longitude]);

  // Draw nearby known trees (Rooted passports in green, OpenStreetMap trees in grey).
  useEffect(() => {
    const group = knownLayerRef.current;
    if (!group) return;
    group.clearLayers();
    for (const p of knownPoints ?? []) {
      L.circleMarker([p.lat, p.lng], {
        radius: p.kind === "passport" ? 7 : 5,
        color: p.kind === "passport" ? "#1e4636" : "#7a8a80",
        weight: 2,
        fillColor: p.kind === "passport" ? "#2a9d8f" : "#b9c4bc",
        fillOpacity: 0.9,
      })
        .bindTooltip(p.label)
        .addTo(group);
    }
  }, [knownPoints]);

  return (
    <div
      ref={containerRef}
      className="h-64 w-full rounded-xl border border-sand-dark"
      aria-label="Tap on the map to choose the tree coordinates"
    />
  );
}
