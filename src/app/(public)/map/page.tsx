import { siteContent } from "@/content/siteContent";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { MapClientWrapper } from "@/components/MapClientWrapper";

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
  if (living && t.latestUpdate.waterStress) reasons.push("Water stress at last check-up");
  if (living && t.latestUpdate.soilCondition === "dry_cracked") reasons.push("Very dry, cracked soil");
  if (living && reportedByPublic) reasons.push("Reported thirsty by a neighbor (QR)");
  return { needsWater: reasons.length > 0, waterReasons: reasons };
}

export default async function MapPage() {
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold text-forest">
          {siteContent.map.pageTitle}
        </h1>
        <p className="mt-2 text-base text-muted leading-relaxed">
          {siteContent.map.intro}
        </p>
      </header>

      <MapClientWrapper trees={mapTrees} species={species} />
    </div>
  );
}
