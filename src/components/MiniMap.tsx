"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { HEALTH_META, type HealthClass } from "@/lib/constants";

/**
 * Small read-only map preview showing one tree's exact location on its passport page.
 */
export default function MiniMap({
  latitude,
  longitude,
  health,
  treeCode,
}: {
  latitude: number;
  longitude: number;
  health: HealthClass;
  treeCode: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(ref.current, {
      center: [latitude, longitude],
      zoom: 17,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    const meta = HEALTH_META[health] ?? HEALTH_META.good;
    const icon = L.divIcon({
      className: "",
      html: `<div style="width:28px;height:28px;border-radius:999px;background:${meta.color};border:3px solid #fbf7f0;color:#fbf7f0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;box-shadow:0 2px 6px rgba(0,0,0,0.3);">${meta.code}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    L.marker([latitude, longitude], { icon, title: treeCode }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [latitude, longitude, health, treeCode]);

  return (
    <div
      ref={ref}
      className="h-56 w-full rounded-xl border border-sand-dark"
      aria-label={`Location map for tree ${treeCode}`}
    />
  );
}
