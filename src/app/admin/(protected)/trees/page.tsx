import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { AdminTreesClient } from "@/components/AdminTreesClient";

export const dynamic = "force-dynamic";

export default async function AdminTreesPage() {
  const [snapshots, species] = await Promise.all([
    getTreeSnapshots({ includeAuthor: true }),
    prisma.species.findMany({
      select: { id: true, commonName: true },
      orderBy: { commonName: "asc" },
    }),
  ]);

  const rows = snapshots.map((t) => ({
    treeCode: t.treeCode,
    parkZone: t.parkZone,
    speciesId: t.species.id,
    speciesName: t.species.commonName,
    scientificName: t.species.scientificName,
    survivalStatus: t.latestUpdate.survivalStatus,
    overallHealth: t.latestUpdate.overallHealth,
    heightM: t.latestUpdate.heightM,
    recordedAt: t.latestUpdate.recordedAt.toISOString(),
    daysSinceUpdate: t.daysSinceUpdate,
    updateCount: t.updateCount,
    needsAttention: t.needsAttention,
    attentionReasons: t.attentionReasons,
    authorName: t.latestUpdate.authorName ?? "Admin",
  }));

  return <AdminTreesClient trees={rows} species={species} />;
}
