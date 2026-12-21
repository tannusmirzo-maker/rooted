"use client";

import { useState } from "react";
import { Download, Mail, MapPin, Phone, Save } from "lucide-motion";
import {
  VOLUNTEER_STATUSES,
  VOLUNTEER_STATUS_META,
  type VolunteerStatus,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";

export interface VolunteerRow {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  ageGroup: string;
  district: string;
  availability: string;
  motivation: string;
  experience: string | null;
  status: VolunteerStatus;
  adminNotes: string | null;
  createdAt: string;
}

export function VolunteersClient({ initialApps }: { initialApps: VolunteerRow[] }) {
  const [apps, setApps] = useState<VolunteerRow[]>(initialApps);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<number | null>(initialApps[0]?.id ?? null);
  const [noteDraft, setNoteDraft] = useState<string>(initialApps[0]?.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleApps =
    statusFilter === "all" ? apps : apps.filter((a) => a.status === statusFilter);
  const selected = apps.find((a) => a.id === selectedId) ?? null;

  function selectApp(app: VolunteerRow) {
    setSelectedId(app.id);
    setNoteDraft(app.adminNotes ?? "");
    setFeedback(null);
  }

  async function updateApp(id: number, patch: { status?: VolunteerStatus; adminNotes?: string }) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/volunteers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const err = await res.json();
        setFeedback(err.error ?? "Failed to save.");
        return;
      }
      const updated = await res.json();
      setApps((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: updated.status,
                adminNotes: updated.adminNotes,
              }
            : item
        )
      );
      setFeedback("Saved changes.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">
            Volunteer Applications
          </h1>
          <p className="mt-1 text-sm text-muted">
            Private to logged-in admins only. Never displayed on the public site.
          </p>
        </div>
        <a data-motion-icon-group
          href="/api/admin/volunteers/export"
          className="btn-secondary py-2.5 px-4 text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2">
        {(["all", ...VOLUNTEER_STATUSES] as const).map((s) => {
          const count =
            s === "all" ? apps.length : apps.filter((a) => a.status === s).length;
          const active = statusFilter === s;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${
                active
                  ? "border-forest bg-forest text-cream"
                  : "border-sand-dark bg-[#fbf7f0] text-ink hover:bg-mint"
              }`}
            >
              {s === "all" ? "All" : VOLUNTEER_STATUS_META[s].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* List */}
        <div className="lg:col-span-5 space-y-2.5">
          {visibleApps.length === 0 ? (
            <div className="paper-card p-6 text-center text-sm text-muted">
              No volunteer applications in this status.
            </div>
          ) : (
            visibleApps.map((app) => {
              const meta = VOLUNTEER_STATUS_META[app.status];
              const isSelected = app.id === selectedId;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => selectApp(app)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-forest bg-mint shadow-card"
                      : "border-sand-dark bg-[#fbf7f0] hover:bg-cream"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-serif text-lg font-bold text-forest">
                      {app.fullName}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    {app.district} · {app.ageGroup} · {formatDate(app.createdAt)}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Details panel */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="paper-card p-8 text-center text-muted">
              Select an application to view full details.
            </div>
          ) : (
            <div className="paper-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-forest">{selected.fullName}</h2>
                  <p className="text-xs text-muted">
                    Applied on {formatDate(selected.createdAt)} · {selected.ageGroup}
                  </p>
                </div>
                <select
                  aria-label="Application status"
                  value={selected.status}
                  disabled={saving}
                  onChange={(e) =>
                    updateApp(selected.id, {
                      status: e.target.value as VolunteerStatus,
                    })
                  }
                  className="field-input w-auto py-2 text-sm font-bold"
                >
                  {VOLUNTEER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      Status: {VOLUNTEER_STATUS_META[s].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <div className="flex items-center gap-2 rounded-xl bg-cream/70 p-3">
                  <Phone className="h-4 w-4 text-forest" aria-hidden="true" />
                  <span>{selected.phone}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-cream/70 p-3">
                  <Mail className="h-4 w-4 text-forest" aria-hidden="true" />
                  <span className="break-all">{selected.email}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-cream/70 p-3">
                  <MapPin className="h-4 w-4 text-forest" aria-hidden="true" />
                  <span>{selected.district}</span>
                </div>
                <div className="rounded-xl bg-cream/70 p-3">
                  <strong>Availability:</strong> {selected.availability}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-forest">
                  Why do they want to work with us?
                </h3>
                <p className="mt-1 rounded-xl border border-sand-dark bg-white p-3.5 text-sm text-ink leading-relaxed">
                  {selected.motivation}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-forest">Experience</h3>
                <p className="mt-1 text-sm text-muted">
                  {selected.experience || "None listed (beginner welcome)."}
                </p>
              </div>

              <div className="border-t border-sand-dark pt-4 space-y-2">
                <label htmlFor="vol-admin-notes" className="field-label">
                  Internal team notes
                </label>
                <textarea
                  id="vol-admin-notes"
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record call/message date or shift assignment..."
                  className="field-input text-sm"
                />
                <div className="flex items-center gap-3">
                  <button data-motion-icon-group
                    type="button"
                    disabled={saving}
                    onClick={() => updateApp(selected.id, { adminNotes: noteDraft })}
                    className="btn-primary py-2 px-4 text-sm"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save note
                  </button>
                  {feedback && (
                    <span className="text-xs font-bold text-teal-dark">{feedback}</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
