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
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const cache = new Map<string, KnownTree[]>();

async function runOverpass(query: string, signal?: AbortSignal): Promise<KnownTree[]> {
  const cached = cache.get(query);
  if (cached) return cached;

  let lastError: unknown = null;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal,
      });
      if (!res.ok) throw new Error(`Overpass ${res.status}`);
      const json = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          tags?: Record<string, string>;
        }>;
      };
      const trees: KnownTree[] = (json.elements ?? [])
        .filter((el) => typeof el.lat === "number" && typeof el.lon === "number")
        .map((el) => ({
          id: el.id,
          lat: el.lat as number,
          lng: el.lon as number,
          species: el.tags?.["species"] ?? el.tags?.["species:en"] ?? el.tags?.["taxon"] ?? null,
          genus: el.tags?.["genus"] ?? null,
          leafType: el.tags?.["leaf_type"] ?? null,
        }));
      cache.set(query, trees);
      return trees;
    } catch (err) {
      if (signal?.aborted) throw err;
      lastError = err;
    }
  }
  throw lastError ?? new Error("Overpass unavailable");
}

/** Known OpenStreetMap trees inside a map rectangle (south, west, north, east). */
export function fetchKnownTreesInBounds(
  south: number,
  west: number,
  north: number,
  east: number,
  signal?: AbortSignal
): Promise<KnownTree[]> {
  const r = (n: number) => n.toFixed(4);
  const query = `[out:json][timeout:20];node["natural"="tree"](${r(south)},${r(west)},${r(north)},${r(east)});out 3000;`;
  return runOverpass(query, signal);
}

/** Known OpenStreetMap trees within `radius` meters of a point. */
export function fetchKnownTreesAround(
  lat: number,
  lng: number,
  radius: number,
  signal?: AbortSignal
): Promise<KnownTree[]> {
  const query = `[out:json][timeout:15];node(around:${Math.round(radius)},${lat.toFixed(6)},${lng.toFixed(6)})["natural"="tree"];out 50;`;
  return runOverpass(query, signal);
}

export function describeKnownTree(t: KnownTree): string {
  if (t.species) return t.species;
  if (t.genus) return t.genus;
  if (t.leafType === "broadleaved") return "Broadleaf tree";
  if (t.leafType === "needleleaved") return "Conifer";
  return "Tree (species not recorded)";
}
