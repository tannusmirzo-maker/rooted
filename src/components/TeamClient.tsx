"use client";

import { useState, type FormEvent } from "react";
import { ShieldCheck, UserPlus } from "lucide-motion";
import { ADMIN_ROLES, ADMIN_ROLE_LABELS, type AdminRole } from "@/lib/constants";

export interface TeamAdminRow {
  id: number;
  adminCode: string;
  fullName: string;
  email: string | null;
  role: AdminRole;
  isActive: boolean;
  updateCount: number;
  createdTreeCount: number;
}

export function TeamClient({
  initialAdmins,
  currentAdminId,
}: {
  initialAdmins: TeamAdminRow[];
  currentAdminId: number;
}) {
  const [admins, setAdmins] = useState<TeamAdminRow[]>(initialAdmins);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("volunteer");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, role, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not add admin.");
        return;
      }
      setAdmins((prev) => [
        ...prev,
        {
          id: json.id,
          adminCode: json.adminCode,
          fullName: json.fullName,
          email: json.email,
          role: json.role,
          isActive: json.isActive,
          updateCount: 0,
          createdTreeCount: 0,
        },
      ]);
      setFullName("");
      setEmail("");
      setPassword("");
      setSuccess(`Created ${json.fullName} with ID ${json.adminCode}. Share this ID and password securely.`);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(target: TeamAdminRow) {
    setError(null);
    setSuccess(null);
    const res = await fetch(`/api/admin/team/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !target.isActive }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Could not update account.");
      return;
    }
    setAdmins((prev) =>
      prev.map((a) => (a.id === target.id ? { ...a, isActive: json.isActive } : a))
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Coordinator only
        </div>
        <h1 className="mt-2 text-3xl font-extrabold text-forest sm:text-4xl">
          Team Admin Accounts
        </h1>
        <p className="mt-1 text-sm text-muted">
          Everyone can register trees and add updates. Only the coordinator can add or deactivate admin accounts.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form onSubmit={handleCreate} className="paper-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-bold text-forest">
              <UserPlus className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Add team member
            </h2>

            {error && (
              <div className="rounded-xl border border-terracotta bg-[#f7e6de] px-3 py-2 text-xs font-bold text-terracotta-dark">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-xl border border-teal/40 bg-mint px-3 py-2 text-xs font-bold text-forest">
                {success}
              </div>
            )}

            <div>
              <label htmlFor="adm-name" className="field-label">
                Full name *
              </label>
              <input
                id="adm-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Javohir Karimov"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="adm-email" className="field-label">
                Email (optional)
              </label>
              <input
                id="adm-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="team@example.com"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="adm-role" className="field-label">
                Role *
              </label>
              <select
                id="adm-role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="field-input"
              >
                {ADMIN_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ADMIN_ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="adm-pass" className="field-label">
                Temporary password (min 8 chars) *
              </label>
              <input
                id="adm-pass"
                type="password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="field-input"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-2.5 text-sm">
              {saving ? "Creating…" : "Create Admin Account"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {admins.map((a) => (
            <div
              key={a.id}
              className={`paper-card p-5 flex flex-wrap items-center justify-between gap-4 ${
                !a.isActive ? "opacity-65 bg-sand/40" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-forest px-2 py-0.5 font-mono text-xs font-bold text-cream">
                    {a.adminCode}
                  </span>
                  <span className="font-serif text-lg font-bold text-forest">
                    {a.fullName}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      a.isActive
                        ? "bg-mint text-forest"
                        : "bg-[#f3dfd8] text-terracotta-dark"
                    }`}
                  >
                    {a.isActive ? "Active" : "Deactivated"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Role: <strong>{ADMIN_ROLE_LABELS[a.role] ?? a.role}</strong>
                  {a.email ? ` · ${a.email}` : ""} · {a.createdTreeCount} registered, {a.updateCount} updates
                </p>
              </div>
              {a.id !== currentAdminId && (
                <button
                  type="button"
                  onClick={() => toggleActive(a)}
                  className={
                    a.isActive
                      ? "rounded-xl border border-terracotta/50 px-3.5 py-2 text-xs font-bold text-terracotta-dark hover:bg-[#f7e6de]"
                      : "rounded-xl border border-forest/40 px-3.5 py-2 text-xs font-bold text-forest hover:bg-mint"
                  }
                >
                  {a.isActive ? "Deactivate" : "Reactivate"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
