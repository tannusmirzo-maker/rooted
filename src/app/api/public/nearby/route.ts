import { NextRequest, NextResponse } from "next/server";
import { getTreeSnapshots } from "@/lib/analytics";
import { distanceMeters } from "@/lib/geo";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/nearby?lat=..&lng=..&radius=25
 * Returns Rooted passport trees close to a point (public data only, no personal info).
 * Used by the automatic duplicate check when registering a new tree.
 */
export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lng = Number(request.nextUrl.searchParams.get("lng"));
  const radius = Math.min(
    Math.max(Number(request.nextUrl.searchParams.get("radius") ?? 25) || 25, 1),
    200
  );

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return NextResponse.json({ error: "lat and lng are required." }, { status: 400 });
  }

  const snapshots = await getTreeSnapshots({ includeAuthor: false });
  const nearby = snapshots
    .map((t) => ({
      treeCode: t.treeCode,
      commonName: t.species.commonName,
      scientificName: t.species.scientificName,
      survivalStatus: t.latestUpdate.survivalStatus,
      latitude: t.latestUpdate.latitude,
      longitude: t.latestUpdate.longitude,
      distanceM: distanceMeters(lat, lng, t.latestUpdate.latitude, t.latestUpdate.longitude),
    }))
    .filter((t) => t.distanceM <= radius)
    .sort((a, b) => a.distanceM - b.distanceM)
    .slice(0, 10)
    .map((t) => ({ ...t, distanceM: Math.round(t.distanceM * 10) / 10 }));

  return NextResponse.json({ nearby });
}
