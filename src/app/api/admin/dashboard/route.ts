import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const [snapshots, totalUpdates, newVolunteers, recentUpdates] =
    await Promise.all([
      getTreeSnapshots({ includeAuthor: true }),
      prisma.treeUpdate.count(),
      prisma.volunteerApplication.count({ where: { status: "new" } }),
      prisma.treeUpdate.findMany({
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        take: 8,
        include: {
          tree: {
            select: {
              treeCode: true,
              parkZone: true,
              species: { select: { commonName: true } },
            },
          },
          author: { select: { fullName: true, adminCode: true } },
        },
      }),
    ]);

  const totalTrees = snapshots.length;
  const aliveTrees = snapshots.filter(
    (t) =>
      t.latestUpdate.survivalStatus === "alive" ||
      t.latestUpdate.survivalStatus === "transplanted"
  ).length;
  const attentionTrees = snapshots.filter((t) => t.needsAttention);

  return NextResponse.json({
    totalTrees,
    aliveTrees,
    survivalRate: totalTrees > 0 ? Math.round((aliveTrees / totalTrees) * 100) : 0,
    totalUpdates,
    attentionCount: attentionTrees.length,
    newVolunteers,
    attentionTrees: attentionTrees.sort((a, b) => {
      const rank = { critical: 0, poor: 1, fair: 2, good: 3 };
      return (
        rank[a.latestUpdate.overallHealth] - rank[b.latestUpdate.overallHealth] ||
        b.daysSinceUpdate - a.daysSinceUpdate
      );
    }),
    recentUpdates: recentUpdates.map((u) => ({
      id: u.id,
      treeCode: u.tree.treeCode,
      speciesName: u.tree.species.commonName,
      parkZone: u.tree.parkZone,
      recordedAt: u.recordedAt,
      overallHealth: u.overallHealth,
      survivalStatus: u.survivalStatus,
      authorName: u.author.fullName,
      authorCode: u.author.adminCode,
      notes: u.notes,
    })),
  });
}
