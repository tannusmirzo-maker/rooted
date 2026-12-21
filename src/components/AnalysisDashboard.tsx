"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TriangleAlert, Download } from "lucide-motion";
import {
  HEALTH_META,
  SURVIVAL_STATUS_META,
  type HealthClass,
  type SurvivalStatus,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { HealthBadge, StatusBadge } from "./Badges";

interface SurvivalGroup {
  label: string;
  total: number;
  alive: number;
  rate: number;
}

export interface AnalysisData {
  total: number;
  aliveCount: number;
  overallSurvivalRate: number;
  byHealth: Array<{ key: HealthClass; count: number }>;
  byStatus: Array<{ key: SurvivalStatus; count: number }>;
  survivalBySpecies: SurvivalGroup[];
  survivalByPlanting: SurvivalGroup[];
  survivalByIrrigation: SurvivalGroup[];
  problems: Array<{ label: string; count: number }>;
  atRiskTrees: Array<{
    treeCode: string;
    speciesName: string;
    parkZone: string | null;
    survivalStatus: SurvivalStatus;
    overallHealth: HealthClass;
    lastUpdated: string;
    daysSinceUpdate: number;
    reasons: string[];
  }>;
}

const STATUS_COLORS: Record<SurvivalStatus, string> = {
  alive: "#17452c",
  transplanted: "#8dbb5a",
  dead: "#6d655c",
  removed: "#d4581c",
  unknown: "#b9c2b3",
};

function SurvivalBarsCard({
  title,
  subtitle,
  groups,
}: {
  title: string;
  subtitle: string;
  groups: SurvivalGroup[];
}) {
  return (
    <div className="panel p-5 sm:p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        <p className="text-xs text-muted">{subtitle}</p>
      </div>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-semibold text-ink">{g.label}</span>
              <span className="text-xs font-semibold text-forest">
                {g.rate}% ({g.alive}/{g.total} alive)
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-fill">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${g.rate}%`,
                  backgroundColor:
                    g.rate >= 80 ? "#17452c" : g.rate >= 50 ? "#8dbb5a" : "#d4581c",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalysisDashboard({ data }: { data: AnalysisData }) {
  const healthChart = data.byHealth.map((h) => ({
    name: HEALTH_META[h.key].label,
    code: HEALTH_META[h.key].code,
    value: h.count,
    color: HEALTH_META[h.key].color,
  }));

  const statusChart = data.byStatus
    .filter((s) => s.count > 0)
    .map((s) => ({
      name: SURVIVAL_STATUS_META[s.key].label,
      value: s.count,
      color: STATUS_COLORS[s.key],
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="heading">
            Analysis
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a data-motion-icon-group href="/api/admin/export/trees" className="btn-secondary py-2 px-3.5 text-sm">
            <Download className="h-4 w-4" aria-hidden="true" />
            Trees CSV
          </a>
          <a data-motion-icon-group href="/api/admin/export/updates" className="btn-secondary py-2 px-3.5 text-sm">
            <Download className="h-4 w-4" aria-hidden="true" />
            Updates CSV
          </a>
        </div>
      </div>

      {/* Summary highlight */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <div className="text-xs font-medium text-muted">Total passports</div>
          <div className="mt-1 text-4xl font-semibold text-forest">
            {data.total}
          </div>
        </div>
        <div className="panel p-5">
          <div className="text-xs font-medium text-muted">Overall survival</div>
          <div className="mt-1 text-4xl font-semibold text-forest">
            {data.overallSurvivalRate}%
          </div>
          <div className="text-xs text-muted">{data.aliveCount} living (incl. transplanted)</div>
        </div>
        <div className="panel p-5 col-span-2 sm:col-span-1">
          <div className="text-xs font-medium text-muted">Flagged at risk</div>
          <div className="mt-1 text-4xl font-semibold text-alert">
            {data.atRiskTrees.length}
          </div>
          <div className="text-xs text-muted">Health, pests, drought, or overdue</div>
        </div>
      </div>

      {/* Health & Status charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="panel p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">Share of trees by health</h2>
          <p className="text-xs text-muted mb-4">
            From the latest check-up of each tree
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthChart} margin={{ top: 5, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#e4e9dd" />
                <XAxis dataKey="name" tick={{ fill: "#14211a", fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#55625a", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e4e9dd",
                    borderRadius: "10px",
                  }}
                />
                <Bar dataKey="value" name="Trees" radius={[8, 8, 0, 0]}>
                  {healthChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-ink">
            {healthChart.map((h) => (
              <span key={h.name} className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: h.color }}
                />
                {h.code} · {h.name}: {h.value}
              </span>
            ))}
          </div>
        </div>

        <div className="panel p-5 sm:p-6">
          <h2 className="text-xl font-semibold text-ink">Share of trees by survival status</h2>
          <p className="text-xs text-muted mb-4">
            Dead and removed trees are still counted here.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={86}
                  innerRadius={44}
                  paddingAngle={2}
                >
                  {statusChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e4e9dd",
                    borderRadius: "10px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink">
            {statusChart.map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                {s.name}: {s.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Survival rate comparisons */}
      <div className="grid gap-6 lg:grid-cols-3">
        <SurvivalBarsCard
          title="Survival by species"
          subtitle="Which species tolerate Tashkent conditions best?"
          groups={data.survivalBySpecies}
        />
        <SurvivalBarsCard
          title="Survival by planting method"
          subtitle="Compare potted saplings, bare-root, micro-forest, and transplanted."
          groups={data.survivalByPlanting}
        />
        <SurvivalBarsCard
          title="Survival by irrigation method"
          subtitle="Compare aryk channels, drip lines, hand watering, and rain-only."
          groups={data.survivalByIrrigation}
        />
      </div>

      {/* Most common problems */}
      <div className="panel p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-ink">Most common problems reported</h2>
        <p className="text-xs text-muted mb-4">
          Number of trees with each problem at their latest check-up
        </p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.problems}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
            >
              <CartesianGrid stroke="#e4e9dd" />
              <XAxis type="number" allowDecimals={false} tick={{ fill: "#55625a", fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="label"
                width={175}
                tick={{ fill: "#14211a", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e4e9dd",
                  borderRadius: "10px",
                }}
              />
              <Bar dataKey="count" name="Trees affected" fill="#d4581c" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* At-risk trees list */}
      <div className="panel p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <TriangleAlert className="h-5 w-5 text-alert" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-ink">Trees at risk & needing care</h2>
        </div>

        {data.atRiskTrees.length === 0 ? (
          <p className="text-sm text-muted">No trees are at risk at the moment.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line text-xs font-medium text-forest">
                <tr>
                  <th className="py-2 pr-4">Tree ID</th>
                  <th className="py-2 pr-4">Species & Zone</th>
                  <th className="py-2 pr-4">Health / Status</th>
                  <th className="py-2 pr-4">Risk Reasons</th>
                  <th className="py-2 pr-4">Last Checked</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.atRiskTrees.map((t) => (
                  <tr key={t.treeCode}>
                    <td className="py-3 pr-4 font-semibold text-forest">
                      <Link href={`/admin/trees/${t.treeCode}`} className="hover:text-alert">
                        {t.treeCode}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-ink">{t.speciesName}</div>
                      <div className="text-xs text-muted">{t.parkZone ?? "No zone"}</div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1.5">
                        <HealthBadge health={t.overallHealth} />
                        <StatusBadge status={t.survivalStatus} />
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        {t.reasons.map((r) => (
                          <span
                            key={r}
                            className="rounded-md bg-alert-soft px-2 py-0.5 text-xs font-semibold text-alert-dark"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted">
                      {formatDate(t.lastUpdated)} ({t.daysSinceUpdate}d ago)
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/admin/trees/${t.treeCode}/update`}
                        className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
                      >
                        Log update
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
