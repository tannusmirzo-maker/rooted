import type { Metadata } from "next";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { MapClientWrapper } from "@/components/MapClientWrapper";

export const metadata: Metadata = { title: "Tree map" };

export const dynamic = "force-dynamic";

/** Automatic "needs water" rule based on the tree's latest check-up. */
function waterNeed(
  t: {
    latestUpdate: { survivalStatus: string; waterStress: boolean; soilCondition: string };
    daysSinceUpdate: number;
  },
  reportedByPublic: boolean
) {
  const living =
    t.latestUpdate.survivalStatus === "alive" || t.latestUpdate.survivalStatus === "transplanted";
  const reasons: string[] = [];
  if (living && t.latestUpdate.waterStress) reasons.push("Water stress");
  if (living && t.latestUpdate.soilCondition === "dry_cracked") reasons.push("Dry and cracked soil");
  if (living && reportedByPublic) reasons.push("Reported by a visitor");
  return { needsWater: reasons.length > 0, waterReasons: reasons };
}

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ species?: string }>;
}) {
  const { species: requestedSpecies } = await searchParams;
  const [snapshots, species, thirstyReports] = await Promise.all([
    getTreeSnapshots({ includeAuthor: false }),
    prisma.species.findMany({
      select: {
        id: true,
        code: true,
        scientificName: true,
        commonName: true,
      },
      orderBy: { commonName: "asc" },
    }),
    prisma.treeReport.findMany({
      where: { status: "open", issue: "needs_water" },
      select: { treeId: true },
    }),
  ]);
  const reportedThirsty = new Set(thirstyReports.map((r) => r.treeId));

  const mapTrees = snapshots.map((t) => ({
    id: t.id,
    treeCode: t.treeCode,
    parkZone: t.parkZone,
    species: t.species,
    latestUpdate: {
      recordedAt: t.latestUpdate.recordedAt.toISOString(),
      survivalStatus: t.latestUpdate.survivalStatus,
      overallHealth: t.latestUpdate.overallHealth,
      heightM: t.latestUpdate.heightM,
      latitude: t.latestUpdate.latitude,
      longitude: t.latestUpdate.longitude,
      photoUrl: t.latestUpdate.photoUrl,
    },
    ...waterNeed(t, reportedThirsty.has(t.id)),
  }));

  const initialSpecies = species.some((sp) => String(sp.id) === requestedSpecies) ? requestedSpecies : undefined;

  return <MapClientWrapper trees={mapTrees} species={species} initialSpecies={initialSpecies} />;
}
