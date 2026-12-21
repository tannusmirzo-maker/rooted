"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Filter, Globe2, MapPin } from "lucide-react";
import { siteContent } from "@/content/siteContent";
import {
  HEALTH_CLASSES,
  HEALTH_META,
  SURVIVAL_STATUSES,
  SURVIVAL_STATUS_META,
  type HealthClass,
  type SurvivalStatus,
} from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";
import { HealthShape } from "./Badges";
import {
  DUPLICATE_RADIUS_M,
  describeKnownTree,
  distanceMeters,
  fetchKnownTreesInBounds,
} from "@/lib/geo";

/** Known OpenStreetMap trees are loaded only when zoomed in, so the request stays small. */
const KNOWN_TREES_MIN_ZOOM = 15;
type KnownStatus = "idle" | "loading" | "ok" | "zoom" | "error";

export interface PublicMapTree {
  id: number;
  treeCode: string;
  parkZone: string | null;
  species: {
    id: number;
    code: string;
    scientificName: string;
    commonName: string;
    localName: string | null;
  };
  latestUpdate: {
    recordedAt: string;
    survivalStatus: SurvivalStatus;
    overallHealth: HealthClass;
    heightM: number | null;
    latitude: number;
    longitude: number;
    photoUrl: string | null;
  };
}

export interface SpeciesOption {
  id: number;
  code: string;
  scientificName: string;
  commonName: string;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildMarkerIcon(health: HealthClass, code: string) {
  const meta = HEALTH_META[health] ?? HEALTH_META.good;
  let shapeSvg = `<circle cx="16" cy="16" r="13" fill="${meta.color}" stroke="#fbf7f0" stroke-width="2.5"/>`;
  if (health === "fair") {
    shapeSvg = `<rect x="4" y="4" width="24" height="24" rx="4" fill="${meta.color}" stroke="#fbf7f0" stroke-width="2.5"/>`;
  } else if (health === "poor") {
    shapeSvg = `<polygon points="16,2 30,16 16,30 2,16" fill="${meta.color}" stroke="#fbf7f0" stroke-width="2.5"/>`;
  } else if (health === "critical") {
    shapeSvg = `<polygon points="16,3 29,27 3,27" fill="${meta.color}" stroke="#fbf7f0" stroke-width="2.5"/>`;
  }

  const labelY = health === "critical" ? "22" : "20.5";

  return L.divIcon({
    className: "rooted-custom-marker",
    html: `<div style="display:flex;flex-direction:column;align-items:center;line-height:1;">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-label="${escapeHtml(meta.label)} health marker">
        ${shapeSvg}
        <text x="16" y="${labelY}" text-anchor="middle" font-size="13" font-weight="900" fill="#fbf7f0" font-family="Lato, sans-serif">${escapeHtml(meta.code)}</text>
      </svg>
      <span style="margin-top:2px;padding:1px 4px;border-radius:4px;background:#fbf7f0;border:1px solid #d4c7a9;font-size:9px;font-weight:700;color:#1e4636;white-space:nowrap;">${escapeHtml(code)}</span>
    </div>`,
    iconSize: [44, 48],
    iconAnchor: [22, 16],
    popupAnchor: [0, -16],
  });
}

export default function PublicTreeMap({
  trees,
  species,
}: {
  trees: PublicMapTree[];
  species: SpeciesOption[];
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const knownLayerRef = useRef<L.LayerGroup | null>(null);

  const [showKnown, setShowKnown] = useState(true);
  const [knownCount, setKnownCount] = useState(0);
  const [knownStatus, setKnownStatus] = useState<KnownStatus>("idle");
  const [mapMoveTick, setMapMoveTick] = useState(0);

  const [speciesFilter, setSpeciesFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredTrees = useMemo(() => {
    return trees.filter((t) => {
      if (speciesFilter !== "all" && String(t.species.id) !== speciesFilter) {
        return false;
      }
      if (statusFilter !== "all" && t.latestUpdate.survivalStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [trees, speciesFilter, statusFilter]);

  // Initialize Leaflet map once on mount (client only!)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const { lat, lng, zoom } = siteContent.map.center;
    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Known trees go underneath our passport markers.
    knownLayerRef.current = L.layerGroup().addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    map.on("moveend", () => setMapMoveTick((n) => n + 1));
    setMapMoveTick(1);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      knownLayerRef.current = null;
    };
  }, []);

  // Re-draw markers whenever filters change
  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const bounds: L.LatLngExpression[] = [];

    for (const tree of filteredTrees) {
      const { latitude, longitude, overallHealth, survivalStatus, heightM, recordedAt, photoUrl } =
        tree.latestUpdate;
      const healthMeta = HEALTH_META[overallHealth] ?? HEALTH_META.good;
      const statusMeta = SURVIVAL_STATUS_META[survivalStatus] ?? SURVIVAL_STATUS_META.unknown;

      const shortId = tree.treeCode.split("-").pop() ?? tree.treeCode;
      const marker = L.marker([latitude, longitude], {
        icon: buildMarkerIcon(overallHealth, `#${shortId}`),
        title: `${tree.treeCode} (${tree.species.commonName}) — ${healthMeta.label}`,
      });

      const safePhoto = photoUrl && (photoUrl.startsWith("/") || photoUrl.startsWith("http"))
        ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(tree.species.commonName)}" style="width:100%;height:126px;object-fit:cover;display:block;border-bottom:1px solid #d4c7a9;" />`
        : "";

      const popupHtml = `
        <div style="font-family:Lato,system-ui,sans-serif;color:#22302a;">
          ${safePhoto}
          <div style="padding:12px;">
            <div style="font-family:Georgia,serif;font-weight:700;font-size:15px;color:#1e4636;">${escapeHtml(tree.treeCode)}</div>
            <div style="font-size:13px;font-weight:700;margin-top:2px;">${escapeHtml(tree.species.commonName)}</div>
            <div style="font-size:11px;font-style:italic;color:#516159;">${escapeHtml(tree.species.scientificName)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
              <span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:${healthMeta.bgSoft};color:${healthMeta.textColor};border:1px solid ${healthMeta.borderColor};">${escapeHtml(healthMeta.code)} · ${escapeHtml(healthMeta.label)}</span>
              <span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#e6dcc6;color:#22302a;">${escapeHtml(statusMeta.label)}</span>
            </div>
            <div style="margin-top:8px;font-size:12px;color:#516159;display:grid;grid-template-columns:1fr 1fr;gap:4px;">
              <span><strong style="color:#1e4636;">Height:</strong> ${escapeHtml(formatNumber(heightM, "m"))}</span>
              <span><strong style="color:#1e4636;">Updated:</strong> ${escapeHtml(formatDate(recordedAt))}</span>
            </div>
            <a href="/trees/${encodeURIComponent(tree.treeCode)}" style="display:block;text-align:center;margin-top:10px;padding:8px 10px;border-radius:10px;background:#1e4636;color:#f4ecdd;font-size:12px;font-weight:700;text-decoration:none;">
              Open Tree Passport →
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { className: "rooted-popup", maxWidth: 280 });
      marker.addTo(group);
      bounds.push([latitude, longitude]);
    }

    if (bounds.length > 0 && (speciesFilter !== "all" || statusFilter !== "all")) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [40, 40], maxZoom: 17 });
    }
  }, [filteredTrees, speciesFilter, statusFilter]);

  // Load "already known" trees from OpenStreetMap for the visible area.
  useEffect(() => {
    const map = mapRef.current;
    const group = knownLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    if (!showKnown) {
      setKnownStatus("idle");
      setKnownCount(0);
      return;
    }
    if (map.getZoom() < KNOWN_TREES_MIN_ZOOM) {
      setKnownStatus("zoom");
      setKnownCount(0);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setKnownStatus("loading");
      const b = map.getBounds();
      try {
        const known = await fetchKnownTreesInBounds(
          b.getSouth(),
          b.getWest(),
          b.getNorth(),
          b.getEast(),
          controller.signal
        );
        if (controller.signal.aborted) return;
        group.clearLayers();
        const renderer = L.canvas({ padding: 0.3 });
        let shown = 0;
        for (const k of known) {
          // Skip OSM points that already have a Rooted passport on the same spot.
          const hasPassport = trees.some(
            (t) =>
              distanceMeters(k.lat, k.lng, t.latestUpdate.latitude, t.latestUpdate.longitude) <=
              DUPLICATE_RADIUS_M
          );
          if (hasPassport) continue;
          shown += 1;
          L.circleMarker([k.lat, k.lng], {
            renderer,
            radius: 4,
            color: "#7a8a80",
            weight: 1,
            fillColor: "#b9c4bc",
            fillOpacity: 0.85,
          })
            .bindPopup(
              `<div style="font-family:Lato,system-ui,sans-serif;color:#22302a;padding:10px;">
                <div style="font-weight:700;color:#1e4636;">Known tree · no passport yet</div>
                <div style="font-size:12px;margin-top:2px;">${escapeHtml(describeKnownTree(k))}</div>
                <div style="font-size:11px;color:#516159;margin-top:6px;">Already mapped in the open OpenStreetMap database. Rooted volunteers can give it a passport and start monitoring its health.</div>
              </div>`,
              { className: "rooted-popup", maxWidth: 240 }
            )
            .addTo(group);
        }
        setKnownCount(shown);
        setKnownStatus("ok");
      } catch {
        if (!controller.signal.aborted) setKnownStatus("error");
      }
    }, 500);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [mapMoveTick, showKnown, trees]);

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="paper-card flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="species-filter" className="field-label flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Filter by species
            </label>
            <select
              id="species-filter"
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="field-input"
            >
              <option value="all">All species ({species.length})</option>
              {species.map((sp) => (
                <option key={sp.id} value={String(sp.id)}>
                  {sp.commonName} ({sp.scientificName})
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label htmlFor="status-filter" className="field-label">
              Filter by survival status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="field-input"
            >
              <option value="all">All statuses</option>
              {SURVIVAL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {SURVIVAL_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-mint px-3.5 py-2.5 text-sm font-bold text-forest">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Showing {filteredTrees.length} of {trees.length} trees
          </span>
        </div>
      </div>

      {/* Accessible Legend (color + shape + text label) */}
      <div
        aria-label="Map health legend"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-sand-dark bg-[#fbf7f0] px-4 py-3 text-sm"
      >
        <span className="font-bold text-forest mr-1">Health markers:</span>
        {HEALTH_CLASSES.map((h) => {
          const meta = HEALTH_META[h];
          return (
            <span key={h} className="inline-flex items-center gap-1.5 text-ink">
              <HealthShape health={h} size={18} />
              <span className="font-bold">{meta.label}</span>
              <span className="text-xs text-muted">
                ({meta.shapeLabel}, {meta.code})
              </span>
            </span>
          );
        })}
      </div>

      {/* Known trees from the open world database */}
      <div className="flex flex-col gap-2 rounded-xl border border-sand-dark bg-[#fbf7f0] px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <label className="inline-flex items-center gap-2 font-bold text-forest">
          <input
            type="checkbox"
            checked={showKnown}
            onChange={(e) => setShowKnown(e.target.checked)}
            className="h-4 w-4 accent-[#1e4636]"
          />
          <Globe2 className="h-4 w-4" aria-hidden="true" />
          Show already-known trees (OpenStreetMap)
          <span
            aria-hidden="true"
            className="ml-1 inline-block h-3 w-3 rounded-full border border-[#7a8a80] bg-[#b9c4bc]"
          />
        </label>
        <span className="text-xs text-muted">
          {knownStatus === "loading" && "Loading known trees for this area…"}
          {knownStatus === "ok" &&
            `${knownCount} known trees in view without a passport yet. We only register new ones.`}
          {knownStatus === "zoom" && "Zoom in to see trees already mapped in this area."}
          {knownStatus === "error" && "The open tree database is busy right now. Move the map to try again."}
          {knownStatus === "idle" && "Hidden"}
        </span>
      </div>

      {/* Map canvas */}
      <div className="paper-card overflow-hidden">
        <div
          ref={mapContainerRef}
          className="h-[460px] w-full sm:h-[560px]"
          aria-label="Interactive map of registered trees in Tashkent"
        />
      </div>
    </div>
  );
}
