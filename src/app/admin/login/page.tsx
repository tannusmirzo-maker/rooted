"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound, ShieldCheck, Sprout } from "lucide-motion";

export default function AdminLoginPage() {
  const router = useRouter();
  const [adminCode, setAdminCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminCode, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Login failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <Link data-motion-icon-group
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Rooted public site
        </Link>

        <div className="paper-card p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-cream">
              <Sprout className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-forest">Team Login</h1>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                Frozen Horse House · Admin Portal
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted">
            Sign in with your assigned Admin ID (for example, <strong>ADM-0001</strong>) and
            password to register trees, log check-ups, or view volunteer applications.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-terracotta bg-[#f7e6de] px-4 py-3 text-sm font-bold text-terracotta-dark"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-code" className="field-label">
                Admin ID
              </label>
              <input
                id="admin-code"
                type="text"
                autoComplete="username"
                required
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="ADM-0001"
                className="field-input uppercase"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="field-input"
              />
            </div>

            <button data-motion-icon-group type="submit" disabled={loading} className="btn-primary w-full">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-teal/30 bg-mint p-4 text-xs text-forest space-y-1">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Classroom demo accounts (password: <code>Rooted2026!</code>)
            </div>
            <ul className="space-y-0.5 pl-1 text-ink">
              <li><code>ADM-0001</code> — Coordinator (Malika)</li>
              <li><code>ADM-0002</code> — Local leader (Rustambek)</li>
              <li><code>ADM-0003</code> — Project participant (Diyora)</li>
              <li><code>ADM-0004</code> — Volunteer (Bekzod)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
