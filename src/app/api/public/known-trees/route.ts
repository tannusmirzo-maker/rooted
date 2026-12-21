import { NextRequest, NextResponse } from "next/server";
import { aroundQuery, boundsQuery, runOverpassQuery, type KnownTree } from "@/lib/geo";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/known-trees?s=&w=&n=&e=   (map rectangle)
 * GET /api/public/known-trees?lat=&lng=&r=  (circle around a point)
 *
 * Reads trees that are already mapped in OpenStreetMap (natural=tree) and caches
 * them in memory, so repeated map views are instant and don't depend on the
 * public Overpass servers every time.
 */
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE = 300;
const cache = new Map<string, { at: number; trees: KnownTree[] }>();

function num(v: string | null): number {
  return v === null ? Number.NaN : Number(v);
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  let query: string;

  if (sp.has("s")) {
    const s = num(sp.get("s"));
    const w = num(sp.get("w"));
    const n = num(sp.get("n"));
    const e = num(sp.get("e"));
    if (![s, w, n, e].every(Number.isFinite) || n <= s || e <= w) {
      return NextResponse.json({ error: "Invalid bounds." }, { status: 400 });
    }
    // Keep requests small: about 6 km across at most.
    if (n - s > 0.06 || e - w > 0.08) {
      return NextResponse.json({ error: "This area is too large, zoom in a bit." }, { status: 400 });
    }
    query = boundsQuery(s, w, n, e);
  } else {
    const lat = num(sp.get("lat"));
    const lng = num(sp.get("lng"));
    const r = Math.min(Math.max(num(sp.get("r")) || 25, 1), 200);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json({ error: "lat and lng are required." }, { status: 400 });
    }
    query = aroundQuery(lat, lng, r);
  }

  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return NextResponse.json({ trees: hit.trees, cached: true });
  }

  try {
    const trees = await runOverpassQuery(query);
    if (cache.size >= MAX_CACHE) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(query, { at: Date.now(), trees });
    return NextResponse.json({ trees, cached: false });
  } catch {
    if (hit) return NextResponse.json({ trees: hit.trees, cached: true, stale: true });
    return NextResponse.json({ error: "OpenStreetMap is busy, try again." }, { status: 503 });
  }
}
