import Link from "next/link";
import {
  TriangleAlert,
  ArrowRight,
  Clock,
  CirclePlus,
  Trees,
  UserCheck,
} from "lucide-motion";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">
            Team Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Quick look at tree health, overdue check-ups, and recent field visits.
          </p>
        </div>
        <Link data-motion-icon-group href="/admin/trees/new" className="btn-primary py-2.5 px-4 text-sm">
          <CirclePlus className="h-4 w-4" aria-hidden="true" />
          Register new tree
        </Link>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="paper-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted">
            <Trees className="h-4 w-4 text-forest" aria-hidden="true" />
            Total trees
          </div>
          <div className="mt-2 font-serif text-4xl font-extrabold text-forest">
            {totalTrees}
          </div>
          <div className="mt-1 text-xs text-muted">
            {survivalRate}% alive ({aliveTrees} living)
          </div>
        </div>

        <div className="paper-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-terracotta">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            Need attention
          </div>
          <div className="mt-2 font-serif text-4xl font-extrabold text-terracotta">
            {attentionTrees.length}
          </div>
          <div className="mt-1 text-xs text-muted">Poor/Critical or 60+ days stale</div>
        </div>

        <div className="paper-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted">
            <Clock className="h-4 w-4 text-teal-dark" aria-hidden="true" />
            Total updates
          </div>
          <div className="mt-2 font-serif text-4xl font-extrabold text-teal-dark">
            {totalUpdates}
          </div>
          <div className="mt-1 text-xs text-muted">Field check-ups recorded</div>
        </div>

        <Link data-motion-icon-group href="/admin/volunteers" className="paper-card p-5 transition hover:border-forest">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-muted">
            <UserCheck className="h-4 w-4 text-forest" aria-hidden="true" />
            New volunteers
          </div>
          <div className="mt-2 font-serif text-4xl font-extrabold text-forest">
            {newVolunteers}
          </div>
          <div className="mt-1 text-xs font-bold text-teal-dark">Review applications →</div>
        </Link>
      </div>

      {/* Attention queue + latest updates */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="paper-card p-5 sm:p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-forest">
              <TriangleAlert className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Trees needing attention
            </h2>
            <Link
              href="/admin/analysis"
              className="text-xs font-bold text-teal-dark hover:underline"
            >
              Open analysis →
            </Link>
          </div>

          {attentionTrees.length === 0 ? (
            <p className="rounded-xl bg-mint p-4 text-sm text-forest">
              All living trees are currently in Good/Fair health and updated within the last 60 days.
            </p>
          ) : (
            <ul className="space-y-3">
              {attentionTrees.map((t) => (
                <li
                  key={t.treeCode}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-dark bg-cream/65 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/trees/${t.treeCode}`}
                        className="font-serif text-lg font-bold text-forest hover:text-terracotta"
                      >
                        {t.treeCode}
                      </Link>
                      <HealthBadge health={t.latestUpdate.overallHealth} />
                    </div>
                    <p className="mt-0.5 text-sm text-ink">
                      {t.species.commonName}
                      {t.parkZone ? ` · ${t.parkZone}` : ""}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {t.attentionReasons.map((reason) => (
                        <span
                          key={reason}
                          className="rounded-md bg-[#f7e6de] px-2 py-0.5 text-xs font-bold text-terracotta-dark"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    href={`/admin/trees/${t.treeCode}/update`}
                    className="rounded-xl bg-forest px-3.5 py-2 text-xs font-bold text-cream hover:bg-forest-light"
                  >
                    Add update
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="paper-card p-5 sm:p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl font-bold text-forest">Latest updates</h2>
            <Link data-motion-icon-group
              href="/admin/trees"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-dark hover:underline"
            >
              All trees
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="space-y-3">
            {recentUpdates.map((u) => (
              <li
                key={u.id}
                className="rounded-xl border border-sand-dark bg-cream/60 p-3.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/admin/trees/${u.tree.treeCode}`}
                    className="font-serif font-bold text-forest hover:text-terracotta"
                  >
                    {u.tree.treeCode}
                  </Link>
                  <span className="text-xs text-muted">{formatDate(u.recordedAt)}</span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <HealthBadge health={u.overallHealth as "good" | "fair" | "poor" | "critical"} />
                  <StatusBadge status={u.survivalStatus as "alive" | "dead" | "removed" | "transplanted" | "unknown"} />
                </div>
                <p className="mt-1.5 text-xs text-muted">
                  {u.tree.species.commonName} · logged by{" "}
                  <strong className="text-forest">{u.author.fullName}</strong> ({u.author.adminCode})
                </p>
                {u.notes && (
                  <p className="mt-1 text-xs text-ink line-clamp-2">{u.notes}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
