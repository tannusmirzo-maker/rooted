"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, Flag, Send } from "lucide-motion";
import { REPORT_ISSUES, REPORT_ISSUE_META, type ReportIssue } from "@/lib/reports";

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
      setError("Please choose what is wrong with the tree.");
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
        setError(json.error ?? "Could not send the report. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="no-print paper-card flex items-start gap-3 p-5">
        <CircleCheck className="mt-0.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
        <div>
          <p className="font-bold text-forest">Thank you! The team has been notified.</p>
          <p className="mt-1 text-sm text-muted">
            Your report appears in the Rooted admin panel right away. A volunteer will check {treeCode}{" "}
            on the next round.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="no-print paper-card space-y-3 p-5">
      <h2 className="flex items-center gap-2 text-xl font-bold text-forest">
        <Flag className="h-5 w-5 text-terracotta" aria-hidden="true" />
        Is this tree in trouble?
      </h2>
      <p className="text-sm text-muted">
        You don&apos;t need an account. Tap what you see and we&apos;ll send a volunteer.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {REPORT_ISSUES.map((key) => {
          const meta = REPORT_ISSUE_META[key];
          const active = issue === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setIssue(key)}
              aria-pressed={active}
              className={`rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition ${
                active
                  ? "border-forest bg-forest text-cream"
                  : "border-sand-dark bg-white text-forest hover:bg-mint"
              }`}
            >
              <span aria-hidden="true">{meta.emoji}</span> {meta.label}
            </button>
          );
        })}
      </div>
      <label htmlFor="report-note" className="field-label !mb-1">
        Details (optional)
      </label>
      <textarea
        id="report-note"
        rows={2}
        maxLength={500}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="e.g. leaves are drooping, branch is broken…"
        className="field-input text-sm"
      />
      <label htmlFor="report-contact" className="field-label !mb-1">
        Phone or Telegram (optional, only the team sees it)
      </label>
      <input
        id="report-contact"
        maxLength={120}
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        className="field-input text-sm"
      />
      {error && (
        <p role="alert" className="text-sm font-bold text-terracotta">
          {error}
        </p>
      )}
      <button data-motion-icon-group type="submit" disabled={sending} className="btn-accent w-full !py-2.5 text-sm">
        <Send className="h-4 w-4" aria-hidden="true" />
        {sending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
