import Link from "next/link";
import { CirclePlus } from "lucide-motion";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import type { HealthClass, SurvivalStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { HealthBadge, StatusBadge } from "@/components/Badges";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [snapshots, totalUpdates, newVolunteers, recentUpdates] =
    await Promise.all([
      getTreeSnapshots({ includeAuthor: true }),
      prisma.treeUpdate.count(),
      prisma.volunteerApplication.count({ where: { status: "new" } }),
      prisma.treeUpdate.findMany({
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        take: 6,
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
  const survivalRate =
    totalTrees > 0 ? Math.round((aliveTrees / totalTrees) * 100) : 0;

  const attentionTrees = snapshots
    .filter((t) => t.needsAttention)
    .sort((a, b) => {
      const rank = { critical: 0, poor: 1, fair: 2, good: 3 };
      return (
        rank[a.latestUpdate.overallHealth] - rank[b.latestUpdate.overallHealth] ||
        b.daysSinceUpdate - a.daysSinceUpdate
      );
    });

  const figures = [
    { label: "Trees", value: totalTrees, note: `${aliveTrees} alive (${survivalRate}%)`, href: "/admin/trees" },
    { label: "Need attention", value: attentionTrees.length, note: "Poor health or 60 days unchecked", href: "#attention", alert: true },
    { label: "Check-ups", value: totalUpdates, note: "All time", href: "/admin/analysis" },
    { label: "New volunteers", value: newVolunteers, note: "Waiting for a reply", href: "/admin/volunteers" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="heading">Dashboard</h1>
        <Link data-motion-icon-group href="/admin/trees/new" className="btn-primary">
          <CirclePlus className="h-5 w-5" aria-hidden="true" />
          Register a tree
        </Link>
      </div>

      <ul className="grid grid-cols-2 overflow-hidden rounded-3xl bg-surface lg:grid-cols-4">
        {figures.map((figure) => (
          <li key={figure.label} className="border-line [&:nth-child(even)]:border-l [&:nth-child(n+3)]:border-t lg:border-l lg:first:border-l-0 lg:[&:nth-child(n+3)]:border-t-0">
            <Link href={figure.href} className="block h-full p-5 transition-colors hover:bg-fill">
              <span className="block text-[15px] font-medium">{figure.label}</span>
              <span
                className={`mt-1 block text-4xl font-semibold ${figure.alert && figure.value > 0 ? "text-alert" : "text-forest"}`}
                style={{ letterSpacing: "-0.04em" }}
              >
                {figure.value}
              </span>
              <span className="mt-1 block text-sm text-muted">{figure.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-8 xl:grid-cols-[3fr_2fr]">
        <section id="attention" className="min-w-0 scroll-mt-24">
          <h2 className="text-xl">Visit these first</h2>
          {attentionTrees.length === 0 ? (
            <p className="mt-3 rounded-3xl bg-surface p-5 text-muted">
              Nothing urgent right now, every living tree is in good or fair health and was checked in the last 60 days.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line rounded-3xl bg-surface px-5">
              {attentionTrees.map((t) => (
                <li key={t.treeCode} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <Link href={`/admin/trees/${t.treeCode}`} className="font-semibold hover:underline">
                      {t.species.commonName}
                      {t.parkZone ? `, ${t.parkZone}` : ""}
                    </Link>
                    <p className="text-[15px] text-muted tabular-nums">{t.treeCode}</p>
                    <p className="mt-1 text-[15px] font-medium text-alert-dark">{t.attentionReasons.join(". ")}</p>
                  </div>
                  <Link href={`/admin/trees/${t.treeCode}/update`} className="btn-secondary">
                    Check up
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="text-xl">Latest check-ups</h2>
          <ul className="mt-3 divide-y divide-line rounded-3xl bg-surface px-5">
            {recentUpdates.map((u) => (
              <li key={u.id} className="py-4 text-[15px]">
                <div className="flex items-baseline justify-between gap-3">
                  <Link href={`/admin/trees/${u.tree.treeCode}`} className="font-semibold tabular-nums hover:underline">
                    {u.tree.treeCode}
                  </Link>
                  <span className="shrink-0 text-muted">{formatDate(u.recordedAt)}</span>
                </div>
                <p className="text-muted">
                  {u.tree.species.commonName}, by {u.author.fullName}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <HealthBadge health={u.overallHealth as HealthClass} />
                  {u.survivalStatus !== "alive" && <StatusBadge status={u.survivalStatus as SurvivalStatus} />}
                </div>
                {u.notes && <p className="mt-1.5 line-clamp-2">{u.notes}</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
