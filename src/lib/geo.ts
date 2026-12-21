/**
 * Geo helpers shared by the public map, the duplicate checker and the nearby API.
 *
 * "Known trees" come from OpenStreetMap (natural=tree), a free open world database
 * that already contains millions of mapped trees. Rooted does not copy them into
 * its own database — it reads them live, so the team only needs to register NEW trees.
 */

export interface KnownTree {
  id: number;
  lat: number;
  lng: number;
  species: string | null;
  genus: string | null;
  leafType: string | null;
}

/** Distance between two points in meters (haversine formula). */
export function distanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Two trees closer than this are treated as "probably the same tree". */
export const DUPLICATE_RADIUS_M = 5;

const OVERPASS_ENDPOINTS = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

type OverpassElement = { id: number; lat?: number; lon?: number; tags?: Record<string, string> };

function toKnownTrees(elements: OverpassElement[]): KnownTree[] {
  return elements
    .filter((el) => typeof el.lat === "number" && typeof el.lon === "number")
    .map((el) => ({
      id: el.id,
      lat: el.lat as number,
      lng: el.lon as number,
      species: el.tags?.["species"] ?? el.tags?.["species:en"] ?? el.tags?.["taxon"] ?? null,
      genus: el.tags?.["genus"] ?? null,
      leafType: el.tags?.["leaf_type"] ?? null,
    }));
}

/**
 * Runs an Overpass (OpenStreetMap) query, trying several public mirrors.
 * Used on the SERVER by /api/public/known-trees, and in the browser as a fallback.
 */
export async function runOverpassQuery(query: string, signal?: AbortSignal): Promise<KnownTree[]> {
  let lastError: unknown = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          // Public Overpass servers reject anonymous scripts; browsers send their own User-Agent.
          ...(typeof window === "undefined"
            ? { "User-Agent": "Rooted-TreePassport/1.0 (student project, Tashkent)" }
            : {}),
        },
        body: "data=" + encodeURIComponent(query),
        signal: signal ?? AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(`Overpass ${endpoint} -> HTTP ${res.status}`);
      const json = (await res.json()) as { elements?: OverpassElement[] };
      return toKnownTrees(json.elements ?? []);
    } catch (err) {
      if (signal?.aborted) throw err;
      if (typeof window === "undefined") {
        console.error("[known-trees]", endpoint, err instanceof Error ? err.message : err);
      }
      lastError = err;
    }
  }
  throw lastError ?? new Error("Overpass unavailable");
}

export function boundsQuery(south: number, west: number, north: number, east: number): string {
  const r = (n: number) => n.toFixed(3);
  return `[out:json][timeout:20];node["natural"="tree"](${r(south)},${r(west)},${r(north)},${r(east)});out 3000;`;
}

export function aroundQuery(lat: number, lng: number, radius: number): string {
  return `[out:json][timeout:15];node(around:${Math.round(radius)},${lat.toFixed(5)},${lng.toFixed(5)})["natural"="tree"];out 50;`;
}

/* ---------- City snapshot (downloaded at build time) ---------- */

interface CitySnapshot {
  bbox: [number, number, number, number]; // south, west, north, east
  /** Parts of the city that failed to download; those views load live instead. */
  missing: Array<[number, number, number, number]>;
  count: number;
  downloadedAt: string;
  trees: KnownTree[];
}

let snapshotPromise: Promise<CitySnapshot | null> | null = null;

/**
 * Loads /known-trees/tashkent.json (created by scripts/fetch-known-trees.mjs during deploy).
 * Returns null if the file is missing, so callers fall back to live queries.
 */
export function getCitySnapshot(): Promise<CitySnapshot | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!snapshotPromise) {
    snapshotPromise = fetch("/known-trees/tashkent.json")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (j: {
          bbox: [number, number, number, number];
          missing?: Array<[number, number, number, number]>;
          count: number;
          downloadedAt: string;
          trees: Array<[number, number, string?, string?]>;
        } | null) => {
          if (!j || !Array.isArray(j.trees)) return null;
          return {
            bbox: j.bbox,
            missing: j.missing ?? [],
            count: j.count,
            downloadedAt: j.downloadedAt,
            trees: j.trees.map(([lat, lng, sp, leaf], i) => ({
              id: i,
              lat,
              lng,
              species: sp || null,
              genus: null,
              leafType: leaf === "b" ? "broadleaved" : leaf === "n" ? "needleleaved" : null,
            })),
          };
        }
      )
      .catch(() => null);
  }
  return snapshotPromise;
}

function insideSnapshot(snap: CitySnapshot, s: number, w: number, n: number, e: number): boolean {
  const [S, W, N, E] = snap.bbox;
  if (!(s >= S && w >= W && n <= N && e <= E)) return false;
  // A view touching an area that failed to download is loaded live instead.
  return !snap.missing.some(([ms, mw, mn, me]) => s < mn && n > ms && w < me && e > mw);
}

const clientCache = new Map<string, KnownTree[]>();

/** Browser helper: ask our own server first (it caches), then OpenStreetMap directly. */
async function loadKnownTrees(params: string, query: string, signal?: AbortSignal): Promise<KnownTree[]> {
  const cached = clientCache.get(params);
  if (cached) return cached;
  let trees: KnownTree[];
  try {
    const res = await fetch(`/api/public/known-trees?${params}`, { signal });
    if (!res.ok) throw new Error(`known-trees ${res.status}`);
    const json = (await res.json()) as { trees: KnownTree[] };
    trees = json.trees;
  } catch (err) {
    if (signal?.aborted) throw err;
    trees = await runOverpassQuery(query, signal);
  }
  clientCache.set(params, trees);
  return trees;
}

/** Known OpenStreetMap trees inside a map rectangle (south, west, north, east). */
export async function fetchKnownTreesInBounds(
  south: number,
  west: number,
  north: number,
  east: number,
  signal?: AbortSignal
): Promise<KnownTree[]> {
  const snap = await getCitySnapshot();
  if (snap && insideSnapshot(snap, south, west, north, east)) {
    return snap.trees.filter(
      (t) => t.lat >= south && t.lat <= north && t.lng >= west && t.lng <= east
    );
  }
  // Round outward to 3 decimals (~100 m) so nearby views share one cached request.
  const s3 = Math.floor(south * 1000) / 1000;
  const w3 = Math.floor(west * 1000) / 1000;
  const n3 = Math.ceil(north * 1000) / 1000;
  const e3 = Math.ceil(east * 1000) / 1000;
  return loadKnownTrees(
    `s=${s3}&w=${w3}&n=${n3}&e=${e3}`,
    boundsQuery(s3, w3, n3, e3),
    signal
  );
}

/** True when a ready-made snapshot covers this rectangle (so any zoom level is fine). */
export async function snapshotCovers(
  south: number,
  west: number,
  north: number,
  east: number
): Promise<boolean> {
  const snap = await getCitySnapshot();
  return Boolean(snap && insideSnapshot(snap, south, west, north, east));
}

/** Known OpenStreetMap trees within `radius` meters of a point. */
export async function fetchKnownTreesAround(
  lat: number,
  lng: number,
  radius: number,
  signal?: AbortSignal
): Promise<KnownTree[]> {
  const snap = await getCitySnapshot();
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((lat * Math.PI) / 180));
  if (snap && insideSnapshot(snap, lat - dLat, lng - dLng, lat + dLat, lng + dLng)) {
    return snap.trees.filter((t) => distanceMeters(lat, lng, t.lat, t.lng) <= radius);
  }
  return loadKnownTrees(
    `lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&r=${Math.round(radius)}`,
    aroundQuery(lat, lng, radius),
    signal
  );
}

export function describeKnownTree(t: KnownTree): string {
  if (t.species) return t.species;
  if (t.genus) return t.genus;
  if (t.leafType === "broadleaved") return "Broadleaf tree";
  if (t.leafType === "needleleaved") return "Conifer";
  return "Tree (species not recorded)";
}
