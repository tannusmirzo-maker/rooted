"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Droplet, Navigation } from "lucide-motion";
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
import { Glass } from "./Glass";
import { WeatherAdvice } from "./WeatherAdvice";
import {
  DUPLICATE_RADIUS_M,
  describeKnownTree,
  distanceMeters,
  fetchKnownTreesInBounds,
  getCitySnapshot,
  snapshotCovers,
} from "@/lib/geo";

/** Live OpenStreetMap queries need a close zoom; the built-in city snapshot works from this zoom. */
const KNOWN_TREES_MIN_ZOOM = 15;
const SNAPSHOT_MIN_ZOOM = 11;

/** Global tree canopy (satellite): University of Maryland / Global Forest Watch tiles. */
const WORLD_CANOPY_TILES =
  "https://tiles.globalforestwatch.org/umd_tree_cover_density_2000/v1.8/tcd_30/{z}/{x}/{y}.png";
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
  /** True when the last check-up showed water stress or very dry soil. */
  needsWater: boolean;
  waterReasons: string[];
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

const DROP =
  '<svg width="9" height="11" viewBox="0 0 9 11" aria-hidden="true"><path d="M4.5 0C6 2.400 9 4.600 9 7A4.500 4 0 0 1 0 7C0 4.600 3 2.400 4.500 0Z" fill="#fff"/></svg>';

function buildMarkerIcon(health: HealthClass, needsWater = false) {
  const meta = HEALTH_META[health] ?? HEALTH_META.good;
  const paint = `fill="${meta.color}" stroke="#ffffff" stroke-width="2.5"`;
  let shape = `<circle cx="16" cy="16" r="12.5" ${paint}/>`;
  if (health === "fair") {
    shape = `<rect x="4" y="4" width="24" height="24" rx="6" ${paint}/>`;
  } else if (health === "poor") {
    shape = `<rect x="6" y="6" width="20" height="20" rx="3.5" transform="rotate(45 16 16)" ${paint}/>`;
  } else if (health === "critical") {
    shape = `<path d="M16 3.5 29.500 27H2.500Z" ${paint} stroke-linejoin="round"/>`;
  }

  const waterBadge = needsWater
    ? `<span style="position:absolute;top:-5px;right:-5px;width:19px;height:19px;border-radius:999px;background:#0a66c2;border:2px solid #fff;display:flex;align-items:center;justify-content:center;">${DROP}</span>`
    : "";

  return L.divIcon({
    className: "rooted-marker",
    html: `<svg width="34" height="34" viewBox="0 0 32 32" style="display:block;filter:drop-shadow(0 2px 3px rgb(14 46 29 / .35))" aria-hidden="true">${shape}<text x="16" y="${health === "critical" ? 23 : 20.5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="inherit">${escapeHtml(meta.code)}</text></svg>${waterBadge}`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -16],
  });
}

/** On wide screens the panel covers the left of the map, so centre what is left. */
const PANEL_WIDTH = 400;
const hasSidePanel = () => window.matchMedia("(min-width: 768px)").matches;

/** Keep popups clear of the navigation and the side panel. */
const popupOptions = (): L.PopupOptions => ({
  className: "rooted-popup",
  maxWidth: 280,
  autoPanPaddingTopLeft: [hasSidePanel() ? PANEL_WIDTH + 20 : 16, hasSidePanel() ? 88 : 16],
  autoPanPaddingBottomRight: [hasSidePanel() ? 80 : 16, 40],
});

export default function PublicTreeMap({
  trees,
  species,
  initialSpecies,
}: {
  trees: PublicMapTree[];
  species: SpeciesOption[];
  initialSpecies?: string;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const knownLayerRef = useRef<L.LayerGroup | null>(null);

  const [showKnown, setShowKnown] = useState(true);
  const [showCanopy, setShowCanopy] = useState(false);
  const [waterOnly, setWaterOnly] = useState(false);
  const [snapshotInfo, setSnapshotInfo] = useState<{
    count: number;
    date: string;
    bbox: [number, number, number, number];
  } | null>(null);
  const canopyLayerRef = useRef<L.TileLayer | null>(null);
  const [knownCount, setKnownCount] = useState(0);
  const [knownStatus, setKnownStatus] = useState<KnownStatus>("idle");
  const [mapMoveTick, setMapMoveTick] = useState(0);

  const [speciesFilter, setSpeciesFilter] = useState<string>(initialSpecies ?? "all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredTrees = useMemo(() => {
    return trees.filter((t) => {
      if (speciesFilter !== "all" && String(t.species.id) !== speciesFilter) {
        return false;
      }
      if (statusFilter !== "all" && t.latestUpdate.survivalStatus !== statusFilter) {
        return false;
      }
      if (waterOnly && !t.needsWater) return false;
      return true;
    });
  }, [trees, speciesFilter, statusFilter, waterOnly]);

  const thirstyTrees = useMemo(() => trees.filter((t) => t.needsWater), [trees]);

  useEffect(() => {
    getCitySnapshot().then((snap) => {
      if (snap) {
        setSnapshotInfo({
          count: snap.count,
          date: new Date(snap.downloadedAt).toLocaleDateString("en-GB"),
          bbox: snap.bbox,
        });
      }
    });
  }, []);

  // Initialize Leaflet map once on mount (client only!)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const { lat, lng, zoom } = siteContent.map.center;
    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom,
      zoomControl: false,
    });
    if (hasSidePanel()) map.panBy([-PANEL_WIDTH / 2, -20], { animate: false });
    L.control.zoom({ position: "topright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      className: "base-tiles",
    }).addTo(map);

    // Added to the map by the effect below once someone switches it on.
    canopyLayerRef.current = L.tileLayer(WORLD_CANOPY_TILES, {
      maxNativeZoom: 12,
      maxZoom: 19,
      opacity: 0.45,
      attribution:
        'Tree cover: Hansen/UMD/Google/USGS/NASA via <a href="https://www.globalforestwatch.org">Global Forest Watch</a>',
    });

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
      canopyLayerRef.current = null;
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

      const marker = L.marker([latitude, longitude], {
        icon: buildMarkerIcon(overallHealth, tree.needsWater),
        title: `${tree.species.commonName}, ${tree.treeCode}: ${healthMeta.label}`,
      });

      const safePhoto =
        photoUrl && (photoUrl.startsWith("/") || photoUrl.startsWith("http"))
          ? `<img src="${escapeHtml(photoUrl)}" alt="" style="width:100%;height:132px;object-fit:cover;display:block;" />`
          : "";
      const chip = (label: string, background: string, color: string) =>
        `<span style="padding:2px 9px;border-radius:999px;font-size:13px;font-weight:500;background:${background};color:${color};">${escapeHtml(label)}</span>`;

      const popupHtml = `
        ${safePhoto}
        <div style="padding:14px 16px 16px;">
          <div style="font-size:17px;font-weight:600;line-height:1.2;">${escapeHtml(tree.species.commonName)}</div>
          <div style="color:#55625a;font-variant-numeric:tabular-nums;">${escapeHtml(tree.treeCode)}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:10px;">
            ${chip(healthMeta.label, healthMeta.bgSoft, healthMeta.textColor)}
            ${survivalStatus === "alive" ? "" : chip(statusMeta.label, "#ebf0e4", "#14211a")}
            ${tree.needsWater ? chip("Needs water", "#e6f1fc", "#0a4a8c") : ""}
          </div>
          <div style="margin-top:10px;">${escapeHtml(formatNumber(heightM, "m"))} tall, checked ${escapeHtml(formatDate(recordedAt))}</div>
          <a href="/trees/${encodeURIComponent(tree.treeCode)}" style="display:flex;align-items:center;justify-content:center;min-height:44px;margin-top:12px;border-radius:999px;background:#17452c;color:#fff;font-size:15px;font-weight:500;text-decoration:none;">Open passport</a>
        </div>
      `;

      marker.bindPopup(popupHtml, popupOptions());
      marker.addTo(group);
      bounds.push([latitude, longitude]);
    }

    if (bounds.length > 0 && (speciesFilter !== "all" || statusFilter !== "all" || waterOnly)) {
      map.fitBounds(L.latLngBounds(bounds), {
        paddingTopLeft: [hasSidePanel() ? PANEL_WIDTH + 40 : 40, 100],
        paddingBottomRight: [60, 40],
        maxZoom: 17,
      });
    }
  }, [filteredTrees, speciesFilter, statusFilter, waterOnly]);

  // World tree cover layer on/off.
  useEffect(() => {
    const map = mapRef.current;
    const layer = canopyLayerRef.current;
    if (!map || !layer) return;
    if (showCanopy && !map.hasLayer(layer)) layer.addTo(map);
    if (!showCanopy && map.hasLayer(layer)) map.removeLayer(layer);
  }, [showCanopy, mapMoveTick]);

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
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const b = map.getBounds();
      const covered = await snapshotCovers(b.getSouth(), b.getWest(), b.getNorth(), b.getEast());
      if (controller.signal.aborted) return;
      if (map.getZoom() < (covered ? SNAPSHOT_MIN_ZOOM : KNOWN_TREES_MIN_ZOOM)) {
        group.clearLayers();
        setKnownStatus("zoom");
        setKnownCount(0);
        return;
      }
      setKnownStatus("loading");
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
            radius: map.getZoom() >= 16 ? 4 : 3,
            color: "#ffffff",
            weight: 1,
            fillColor: "#6f9a5e",
            fillOpacity: 0.85,
          })
            .bindPopup(
              `<div style="padding:16px 44px 16px 16px;">
                <div style="font-size:16px;font-weight:600;line-height:1.25;">${escapeHtml(describeKnownTree(k))}</div>
                <div style="margin-top:4px;color:#55625a;">This tree is on OpenStreetMap but doesn't have a passport yet.</div>
              </div>`,
              popupOptions()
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

  const knownNote = {
    idle: "",
    loading: "Loading…",
    ok: `${knownCount.toLocaleString("en-US")} in view`,
    zoom: "Zoom in to see them",
    error: "OpenStreetMap is busy, move the map to try again.",
  }[knownStatus];

  function showWholeCity() {
    if (!snapshotInfo) return;
    const [s0, w0, n0, e0] = snapshotInfo.bbox;
    setShowKnown(true);
    setWaterOnly(false);
    mapRef.current?.fitBounds([
      [s0 + 0.02, w0 + 0.03],
      [n0 - 0.02, e0 - 0.03],
    ]);
  }

  return (
    <div className="relative isolate md:h-[100svh] md:min-h-[620px]">
      <div
        ref={mapContainerRef}
        className="map-under-nav h-[58svh] w-full md:!absolute md:inset-0 md:h-full"
        aria-label="Map of registered trees"
      />

      <Glass
        as="aside"
        aria-label="Trees and filters"
        className="glass-solid z-10 -mt-7 overflow-hidden rounded-t-[28px] md:!absolute md:bottom-5 md:left-5 md:top-24 md:mt-0 md:w-[372px] md:rounded-[28px]"
      >
        <div className="px-5 pb-8 pt-5 md:h-full md:overflow-y-auto md:pb-5">
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="text-2xl">{siteContent.map.pageTitle}</h1>
            <p className="text-[15px] text-muted tabular-nums" aria-live="polite">
              {filteredTrees.length === trees.length
                ? `${trees.length} trees`
                : `${filteredTrees.length} of ${trees.length} trees`}
            </p>
          </div>

          <div role="group" aria-label="Which trees to show" className="mt-4 grid grid-cols-2 rounded-full bg-forest-dark/[0.08] p-1">
            {[
              { on: !waterOnly, label: "All trees", set: () => setWaterOnly(false) },
              { on: waterOnly, label: `Needs water (${thirstyTrees.length})`, set: () => setWaterOnly(true) },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={option.on}
                onClick={option.set}
                className="h-10 rounded-full text-[15px] font-medium text-ink/80 transition aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-[0_1px_4px_rgb(14_46_29/0.2)]"
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <select
              aria-label="Species"
              value={speciesFilter}
              onChange={(e) => setSpeciesFilter(e.target.value)}
              className="glass-field"
            >
              <option value="all">All species</option>
              {species.map((sp) => (
                <option key={sp.id} value={String(sp.id)}>
                  {sp.commonName}
                </option>
              ))}
            </select>
            <select
              aria-label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="glass-field"
            >
              <option value="all">Any status</option>
              {SURVIVAL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {SURVIVAL_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>

          <ul aria-label="Health markers" className="mt-4 flex flex-wrap justify-between gap-x-3 gap-y-1.5 text-sm">
            {HEALTH_CLASSES.map((h) => (
              <li key={h} className="inline-flex items-center gap-1.5">
                <HealthShape health={h} size={18} />
                {HEALTH_META[h].label}
              </li>
            ))}
          </ul>

          <section aria-labelledby="watering-list-heading" className="mt-5 border-t border-forest-dark/10 pt-4">
            <h2 id="watering-list-heading" className="text-lg">
              Watering list
            </h2>
            <WeatherAdvice lat={siteContent.map.center.lat} lng={siteContent.map.center.lng} />
            {thirstyTrees.length === 0 ? (
              <p className="mt-2 text-[15px] text-muted">No tree needs water right now.</p>
            ) : (
              <ul className="mt-2">
                {thirstyTrees.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 border-b border-forest-dark/10 last:border-0">
                    <a data-motion-icon-group href={`/trees/${encodeURIComponent(t.treeCode)}`} className="group flex min-w-0 flex-1 items-center gap-3 py-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-water text-white">
                        <Droplet className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 leading-snug">
                        <span className="block font-medium group-hover:underline">{t.species.commonName}</span>
                        {t.parkZone && <span className="block text-sm text-muted">{t.parkZone}</span>}
                        <span className="block text-sm text-water-dark">{t.waterReasons.map((r, i) => (i ? r.toLowerCase() : r)).join(", ")}</span>
                      </span>
                    </a>
                    <a data-motion-icon-group
                      href={`https://www.google.com/maps/dir/?api=1&destination=${t.latestUpdate.latitude},${t.latestUpdate.longitude}&travelmode=walking`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Walking route to ${t.treeCode}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-water transition hover:bg-water/10"
                    >
                      <Navigation className="h-5 w-5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="Map layers" className="mt-4 border-t border-forest-dark/10 pt-2">
            <LayerSwitch
              label="Trees without a passport"
              note={knownNote}
              checked={showKnown}
              onChange={setShowKnown}
            />
            <LayerSwitch label="Tree cover from satellite" checked={showCanopy} onChange={setShowCanopy} />
            {snapshotInfo && (
              <button type="button" onClick={showWholeCity} className="link mt-2 min-h-[44px] text-left text-[15px]">
                See all {snapshotInfo.count.toLocaleString("en-US")} mapped trees in Tashkent
              </button>
            )}
          </section>
        </div>
      </Glass>
    </div>
  );
}

function LayerSwitch({
  label,
  note,
  checked,
  onChange,
}: {
  label: string;
  note?: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-1.5">
      <span className="leading-snug">
        {label}
        {note && <span className="block text-sm text-muted">{note}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="switch" />
    </label>
  );
}
