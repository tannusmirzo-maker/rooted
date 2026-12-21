"use client";

import { useState, type FormEvent } from "react";
import { Axe, Bug, CircleEllipsis, Droplet, Tag, TreeDeciduous } from "lucide-motion";
import { REPORT_ISSUES, REPORT_ISSUE_META, type ReportIssue } from "@/lib/reports";

const ISSUE_ICONS: Record<ReportIssue, typeof Tag> = {
  needs_water: Droplet,
  damaged: TreeDeciduous,
  pests: Bug,
  tag_missing: Tag,
  cut_down: Axe,
  other: CircleEllipsis,
};

/**
 * "Report a problem" box on every public tree passport.
 * Anyone who scans the QR tag can tell the team that a tree needs help,
 * so monitoring does not depend only on scheduled volunteer visits.
 */
export function ReportProblemForm({ treeCode }: { treeCode: string }) {
  const [issue, setIssue] = useState<ReportIssue | null>(null);
  const [note, setNote] = useState("");
  const [contact, setContact] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!issue) {
      setError("Choose what's wrong first.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/public/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ treeCode, issue, note, contact }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "We couldn't send your report, please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("We couldn't connect, please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="no-print rounded-3xl bg-lawn p-6 text-forest-dark" role="status">
        <p className="text-xl font-semibold">Thank you, the team has it</p>
        <p className="mt-1">A volunteer will check {treeCode} on the next round.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="no-print rounded-3xl bg-surface p-5 sm:p-6">
      <h2 className="text-xl">Is this tree in trouble?</h2>
      <p className="mt-1 text-[15px] text-muted">Tell us what you see, you don't need an account.</p>
      <div role="group" aria-label="What's wrong" className="mt-4 grid grid-cols-2 gap-2">
        {REPORT_ISSUES.map((key) => {
          const Icon = ISSUE_ICONS[key];
          return (
            <button data-motion-icon-group
              key={key}
              type="button"
              onClick={() => setIssue(key)}
              aria-pressed={issue === key}
              className="flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-fill px-3 py-2 text-left text-sm font-medium leading-tight transition hover:bg-line aria-pressed:bg-forest aria-pressed:text-white"
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              {REPORT_ISSUE_META[key].label}
            </button>
          );
        })}
      </div>

      {issue && (
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="report-note" className="field-label">
              Details <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="report-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="field-input"
            />
          </div>
          <div>
            <label htmlFor="report-contact" className="field-label">
              Phone or Telegram <span className="font-normal text-muted">(optional, only the team sees it)</span>
            </label>
            <input
              id="report-contact"
              maxLength={120}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="field-input"
            />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-[15px] font-medium text-alert-dark">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending} className="btn-primary mt-4 w-full">
        {sending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
