"use client";

import { useEffect, useMemo, useState } from "react";
import { TriangleAlert, CircleCheck, Earth, LoaderCircle, ScanSearch } from "lucide-motion";
import {
  DUPLICATE_RADIUS_M,
  describeKnownTree,
  distanceMeters,
  fetchKnownTreesAround,
  type KnownTree,
} from "@/lib/geo";
import type { PickerKnownPoint } from "./CoordinatePickerMap";

interface NearbyPassport {
  treeCode: string;
  commonName: string;
  scientificName: string;
  survivalStatus: string;
  latitude: number;
  longitude: number;
  distanceM: number;
}

export type DuplicateVerdict = "checking" | "new" | "known-osm" | "duplicate" | "unavailable";

/** How far around the pin we look for existing trees. */
const SEARCH_RADIUS_M = 25;

/**
 * Automatic check shown while registering a NEW tree.
 * It looks for (1) Rooted passports and (2) trees already mapped in OpenStreetMap
 * near the chosen point, so the same tree never gets two passports.
 */
export function DuplicateCheck({
  latitude,
  longitude,
  confirmed,
  onConfirmedChange,
  onVerdictChange,
  onKnownPointsChange,
}: {
  latitude: number;
  longitude: number;
  confirmed: boolean;
  onConfirmedChange: (value: boolean) => void;
  onVerdictChange: (verdict: DuplicateVerdict) => void;
  onKnownPointsChange: (points: PickerKnownPoint[]) => void;
}) {
  const [passports, setPassports] = useState<NearbyPassport[]>([]);
  const [osmTrees, setOsmTrees] = useState<KnownTree[]>([]);
  const [loading, setLoading] = useState(true);
  const [osmFailed, setOsmFailed] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(async () => {
      const passportReq = fetch(
        `/api/public/nearby?lat=${latitude}&lng=${longitude}&radius=${SEARCH_RADIUS_M}`,
        { signal: controller.signal }
      )
        .then((r) => (r.ok ? r.json() : { nearby: [] }))
        .then((j: { nearby?: NearbyPassport[] }) => j.nearby ?? [])
        .catch(() => [] as NearbyPassport[]);

      const osmReq = fetchKnownTreesAround(latitude, longitude, SEARCH_RADIUS_M, controller.signal)
        .then((list) => {
          setOsmFailed(false);
          return list;
        })
        .catch(() => {
          if (!controller.signal.aborted) setOsmFailed(true);
          return [] as KnownTree[];
        });

      const [p, o] = await Promise.all([passportReq, osmReq]);
      if (controller.signal.aborted) return;
      setPassports(p);
      setOsmTrees(o);
      setLoading(false);
    }, 600);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [latitude, longitude]);

  const closestPassport = passports[0] ?? null;
  const osmWithDistance = useMemo(
    () =>
      osmTrees
        .map((t) => ({ ...t, distanceM: distanceMeters(latitude, longitude, t.lat, t.lng) }))
        .sort((a, b) => a.distanceM - b.distanceM),
    [osmTrees, latitude, longitude]
  );
  const closestOsm = osmWithDistance[0] ?? null;

  const verdict: DuplicateVerdict = loading
    ? "checking"
    : closestPassport && closestPassport.distanceM <= DUPLICATE_RADIUS_M
      ? "duplicate"
      : closestOsm && closestOsm.distanceM <= DUPLICATE_RADIUS_M
        ? "known-osm"
        : osmFailed
          ? "unavailable"
          : "new";

  useEffect(() => {
    onVerdictChange(verdict);
  }, [verdict, onVerdictChange]);

  useEffect(() => {
    const points: PickerKnownPoint[] = [
      ...passports.map((p) => ({
        lat: p.latitude,
        lng: p.longitude,
        kind: "passport" as const,
        label: `${p.treeCode} · ${p.commonName} (${p.distanceM} m)`,
      })),
      ...osmWithDistance.map((t) => ({
        lat: t.lat,
        lng: t.lng,
        kind: "osm" as const,
        label: `Known tree: ${describeKnownTree(t)} (${t.distanceM.toFixed(1)} m)`,
      })),
    ];
    onKnownPointsChange(points);
  }, [passports, osmWithDistance, onKnownPointsChange]);

  // Moving the pin resets the "this is a different tree" confirmation.
  useEffect(() => {
    onConfirmedChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude]);

  if (verdict === "checking") {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
        Checking if a tree is already registered near this point…
      </div>
    );
  }

  if (verdict === "duplicate" && closestPassport) {
    return (
      <div role="alert" className="space-y-2 rounded-xl border border-warn/40 bg-warn-soft px-4 py-3 text-sm text-ink">
        <p className="flex items-center gap-2 font-semibold text-warn">
          <TriangleAlert className="h-4 w-4" aria-hidden="true" />
          This tree probably already has a passport
        </p>
        <p>
          <a
            href={`/admin/trees/${encodeURIComponent(closestPassport.treeCode)}`}
            className="font-semibold text-forest underline"
          >
            {closestPassport.treeCode}
          </a>{" "}
          ({closestPassport.commonName}) is only {closestPassport.distanceM} m away, so add a
          check-up to that tree instead of creating a new passport.
        </p>
        <label className="flex items-center gap-2 text-xs font-semibold text-forest">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => onConfirmedChange(e.target.checked)}
            className="h-4 w-4 accent-[#17452c]"
          />
          I checked on site and this is a different tree
        </label>
      </div>
    );
  }

  if (verdict === "known-osm" && closestOsm) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-line bg-fill px-4 py-3 text-sm text-ink">
        <Earth className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
        <span>
          OpenStreetMap already lists a tree here ({describeKnownTree(closestOsm)}, {closestOsm.distanceM.toFixed(1)} m
          away), and it doesn't have a passport yet, so you can go ahead and register it.
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 rounded-xl border border-line bg-fill px-4 py-3 text-sm text-ink">
      {verdict === "unavailable" ? (
        <ScanSearch className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
      ) : (
        <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
      )}
      <span>
        This looks like a new tree, there is no Rooted passport within{" "}
        {DUPLICATE_RADIUS_M} m
        {verdict === "unavailable"
          ? ", but we couldn't reach OpenStreetMap to check there too."
          : " and nothing mapped here in OpenStreetMap."}
      </span>
    </div>
  );
}
