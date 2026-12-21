"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Flag, RotateCcw } from "lucide-motion";
import { REPORT_ISSUE_META, type ReportIssue } from "@/lib/reports";
import { formatDate } from "@/lib/format";

export interface AdminReport {
  id: number;
  treeCode: string;
  commonName: string;
  issue: string;
  note: string | null;
  contact: string | null;
  status: "open" | "resolved";
  createdAt: string;
}

export function ReportsClient({ initialReports }: { initialReports: AdminReport[] }) {
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState<"open" | "resolved" | "all">("open");
  const [busyId, setBusyId] = useState<number | null>(null);

  async function setStatus(id: number, status: "open" | "resolved") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReports((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
      }
    } finally {
      setBusyId(null);
    }
  }

  const shown = reports.filter((r) => filter === "all" || r.status === filter);
  const openCount = reports.filter((r) => r.status === "open").length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-3xl font-extrabold text-forest">
          <Flag className="h-7 w-7 text-terracotta" aria-hidden="true" />
          Public reports
        </h1>
        <p className="mt-1 text-sm text-muted">
          Problems sent by people who scanned a tree&apos;s QR tag. Open &quot;looks thirsty&quot; reports
          also put the tree on the public watering list automatically.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {(["open", "resolved", "all"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold ${
              filter === f ? "bg-forest text-cream" : "border border-sand-dark bg-white text-forest"
            }`}
          >
            {f === "open" ? `Open (${openCount})` : f === "resolved" ? "Resolved" : "All"}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="paper-card p-6 text-sm font-bold text-forest">Nothing here. 🌳</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((r) => {
            const meta = REPORT_ISSUE_META[r.issue as ReportIssue] ?? REPORT_ISSUE_META.other;
            return (
              <li key={r.id} className="paper-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <p className="font-bold text-ink">
                    <span aria-hidden="true">{meta.emoji}</span> {meta.label}
                  </p>
                  <p className="text-sm">
                    <Link
                      href={`/admin/trees/${encodeURIComponent(r.treeCode)}`}
                      className="font-bold text-forest underline"
                    >
                      {r.treeCode}
                    </Link>{" "}
                    · {r.commonName} · {formatDate(r.createdAt)}
                  </p>
                  {r.note && <p className="text-sm text-ink">&ldquo;{r.note}&rdquo;</p>}
                  {r.contact && <p className="text-xs text-muted">Contact: {r.contact}</p>}
                </div>
                {r.status === "open" ? (
                  <button data-motion-icon-group
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => setStatus(r.id, "resolved")}
                    className="btn-primary shrink-0 !px-3 !py-2 text-sm"
                  >
                    <CircleCheck className="h-4 w-4" aria-hidden="true" />
                    Mark resolved
                  </button>
                ) : (
                  <button data-motion-icon-group
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => setStatus(r.id, "open")}
                    className="btn-secondary shrink-0 !px-3 !py-2 text-sm"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reopen
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
