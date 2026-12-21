"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Mark } from "@/components/Mark";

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
      setError("We couldn't connect, please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-lawn px-5 py-10">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 text-lg font-semibold text-forest-dark">
          <Mark />
          Rooted
        </Link>

        <form onSubmit={handleSubmit} className="mt-3 space-y-4 rounded-3xl bg-surface p-6 sm:p-7">
          <h1 className="text-2xl">Team login</h1>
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
              className="field-input"
            />
          </div>

          {error && (
            <p role="alert" className="text-[15px] font-medium text-alert-dark">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="mt-5 px-1 text-[15px] text-forest-dark">
          <p>
            Demo accounts, password <span className="font-semibold">Rooted2026!</span>
          </p>
          <ul className="mt-1 tabular-nums">
            <li>ADM-0001 coordinator</li>
            <li>ADM-0002 local leader</li>
            <li>ADM-0003 participant</li>
            <li>ADM-0004 volunteer</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
