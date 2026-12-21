"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  TriangleAlert,
  Download,
  CirclePlus,
  Search,
} from "lucide-motion";
import {
  HEALTH_CLASSES,
  HEALTH_META,
  SURVIVAL_STATUSES,
  SURVIVAL_STATUS_META,
  type HealthClass,
  type SurvivalStatus,
} from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";
import { HealthBadge, StatusBadge } from "./Badges";

export interface AdminTreeRow {
  treeCode: string;
  parkZone: string | null;
  speciesId: number;
  speciesName: string;
  scientificName: string;
  survivalStatus: SurvivalStatus;
  overallHealth: HealthClass;
  heightM: number | null;
  recordedAt: string;
  daysSinceUpdate: number;
  updateCount: number;
  needsAttention: boolean;
  attentionReasons: string[];
  authorName: string;
}

export function AdminTreesClient({
  trees,
  species,
}: {
  trees: AdminTreeRow[];
  species: Array<{ id: number; commonName: string }>;
}) {
  const [query, setQuery] = useState("");
  const [speciesFilter, setSpeciesFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [healthFilter, setHealthFilter] = useState("all");
  const [onlyAttention, setOnlyAttention] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trees.filter((t) => {
      if (q) {
        const hit =
          t.treeCode.toLowerCase().includes(q) ||
          t.speciesName.toLowerCase().includes(q) ||
          t.scientificName.toLowerCase().includes(q) ||
          (t.parkZone ?? "").toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (speciesFilter !== "all" && String(t.speciesId) !== speciesFilter) {
        return false;
      }
      if (statusFilter !== "all" && t.survivalStatus !== statusFilter) {
        return false;
      }
      if (healthFilter !== "all" && t.overallHealth !== healthFilter) {
        return false;
      }
      if (onlyAttention && !t.needsAttention) {
        return false;
      }
      return true;
    });
  }, [trees, query, speciesFilter, statusFilter, healthFilter, onlyAttention]);

  return (
    <div className="space-y-5">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">
            Registered Trees
          </h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} of {trees.length} trees shown. Click any Tree ID to open its full passport & history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a data-motion-icon-group
            href="/api/admin/export/trees"
            className="btn-secondary py-2.5 px-4 text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export trees CSV
          </a>
          <a data-motion-icon-group
            href="/api/admin/export/updates"
            className="btn-secondary py-2.5 px-4 text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export updates CSV
          </a>
          <Link data-motion-icon-group
            href="/admin/trees/new"
            className="btn-primary py-2.5 px-4 text-sm"
          >
            <CirclePlus className="h-4 w-4" aria-hidden="true" />
            Register tree
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="paper-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label htmlFor="tree-search" className="field-label">
            Search ID, species, or zone
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" aria-hidden="true" />
            <input
              id="tree-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. PLAORI or Juniper"
              className="field-input pl-9"
            />
          </div>
        </div>

        <div>
          <label htmlFor="adm-species-filter" className="field-label">
            Species
          </label>
          <select
            id="adm-species-filter"
            value={speciesFilter}
            onChange={(e) => setSpeciesFilter(e.target.value)}
            className="field-input"
          >
            <option value="all">All</option>
            {species.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.commonName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="adm-health-filter" className="field-label">
            Health
          </label>
          <select
            id="adm-health-filter"
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="field-input"
          >
            <option value="all">All</option>
            {HEALTH_CLASSES.map((h) => (
              <option key={h} value={h}>
                {HEALTH_META[h].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="adm-status-filter" className="field-label">
            Status
          </label>
          <select
            id="adm-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="field-input"
          >
            <option value="all">All</option>
            {SURVIVAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {SURVIVAL_STATUS_META[s].label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-5">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-terracotta-dark">
            <input
              type="checkbox"
              checked={onlyAttention}
              onChange={(e) => setOnlyAttention(e.target.checked)}
              className="h-4 w-4 accent-terracotta"
            />
            Show only trees needing attention (Poor/Critical or 60+ days without update)
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="paper-card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-sand-dark bg-sand/50 text-xs font-bold uppercase tracking-wider text-forest">
            <tr>
              <th className="px-4 py-3">Tree ID</th>
              <th className="px-4 py-3">Species & Zone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Health</th>
              <th className="px-4 py-3">Height</th>
              <th className="px-4 py-3">Last Update</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted">
                  No trees match your current filters.
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.treeCode} className="hover:bg-mint/35 transition">
                  <td className="px-4 py-3.5 align-top">
                    <Link
                      href={`/admin/trees/${t.treeCode}`}
                      className="font-serif text-base font-bold text-forest hover:text-terracotta"
                    >
                      {t.treeCode}
                    </Link>
                    {t.needsAttention && (
                      <div className="mt-1 flex items-center gap-1 text-[11px] font-bold text-terracotta-dark">
                        <TriangleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t.attentionReasons[0]}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-bold text-ink">{t.speciesName}</div>
                    <div className="text-xs italic text-muted">{t.scientificName}</div>
                    {t.parkZone && (
                      <div className="text-xs text-muted">{t.parkZone}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <StatusBadge status={t.survivalStatus} />
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <HealthBadge health={t.overallHealth} />
                  </td>
                  <td className="px-4 py-3.5 align-top font-bold text-ink">
                    {formatNumber(t.heightM, "m")}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-bold text-ink">{formatDate(t.recordedAt)}</div>
                    <div className="text-xs text-muted">
                      {t.updateCount} visits · by {t.authorName}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/admin/trees/${t.treeCode}`}
                        className="rounded-lg border border-forest/30 bg-white px-2.5 py-1.5 text-xs font-bold text-forest hover:bg-mint"
                      >
                        Passport
                      </Link>
                      <Link
                        href={`/admin/trees/${t.treeCode}/update`}
                        className="rounded-lg bg-forest px-2.5 py-1.5 text-xs font-bold text-cream hover:bg-forest-light"
                      >
                        + Update
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
