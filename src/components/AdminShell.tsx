"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChartColumn,
  ExternalLink,
  Flag,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  CirclePlus,
  QrCode,
  Sprout,
  Trees,
  Users,
  UserCheck,
  X,
} from "lucide-motion";
import { ADMIN_ROLE_LABELS, type AdminRole } from "@/lib/constants";

interface AdminShellProps {
  admin: {
    adminCode: string;
    fullName: string;
    role: AdminRole;
  };
  children: React.ReactNode;
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/trees", label: "Trees", icon: Trees, exact: false },
    { href: "/admin/trees/new", label: "Register Tree", icon: CirclePlus, exact: true },
    { href: "/admin/analysis", label: "Analysis", icon: ChartColumn, exact: false },
    { href: "/admin/reports", label: "Public Reports", icon: Flag, exact: false },
    { href: "/admin/qr-tags", label: "Print QR Tags", icon: QrCode, exact: false },
    { href: "/admin/volunteers", label: "Volunteers", icon: UserCheck, exact: false },
    { href: "/admin/species", label: "Species", icon: Leaf, exact: false },
    ...(admin.role === "coordinator"
      ? [{ href: "/admin/team", label: "Team Admins", icon: Users, exact: false }]
      : []),
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Top bar */}
      <header className="no-print sticky top-0 z-40 border-b border-forest-light bg-forest text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button data-motion-icon-group
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cream/30 lg:hidden"
              aria-label={navOpen ? "Close admin menu" : "Open admin menu"}
            >
              {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link data-motion-icon-group href="/admin" className="flex items-center gap-2">
              <Sprout className="h-6 w-6 text-sand" aria-hidden="true" />
              <span className="font-serif text-xl font-bold">Rooted Admin</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-bold leading-tight">{admin.fullName}</div>
              <div className="text-xs text-sand">
                {admin.adminCode} · {ADMIN_ROLE_LABELS[admin.role] ?? admin.role}
              </div>
            </div>
            <Link data-motion-icon-group
              href="/map"
              className="hidden items-center gap-1 rounded-lg border border-cream/30 px-3 py-1.5 text-xs font-bold text-cream hover:bg-cream hover:text-forest md:inline-flex"
            >
              Public Map
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button data-motion-icon-group
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-3 py-2 text-xs font-bold text-cream transition hover:bg-terracotta-dark"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop sidebar */}
        <aside className="no-print hidden w-56 shrink-0 lg:block">
          <nav aria-label="Admin navigation" className="sticky top-20 space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : item.href === "/admin/trees"
                  ? pathname.startsWith("/admin/trees") && pathname !== "/admin/trees/new"
                  : pathname.startsWith(item.href);

              return (
                <Link data-motion-icon-group
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                    isActive
                      ? "bg-forest text-cream shadow-card"
                      : "text-ink hover:bg-mint hover:text-forest"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 mt-4 border-t border-sand-dark">
              <Link data-motion-icon-group
                href="/"
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-muted hover:bg-sand/70 hover:text-forest"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Public Site
              </Link>
            </div>
          </nav>
        </aside>

        {/* Mobile slide-down menu */}
        {navOpen && (
          <div className="no-print fixed inset-x-0 top-[61px] z-30 border-b border-sand-dark bg-[#fbf7f0] p-4 shadow-lg lg:hidden">
            <div className="mb-3 rounded-xl bg-mint px-3 py-2 text-xs text-forest">
              <strong>{admin.fullName}</strong> · {admin.adminCode} ({ADMIN_ROLE_LABELS[admin.role]})
            </div>
            <nav className="grid grid-cols-2 gap-2">
              {links.map((item) => {
                const Icon = item.icon;
                return (
                  <Link data-motion-icon-group
                    key={item.href}
                    href={item.href}
                    onClick={() => setNavOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-sand-dark bg-white px-3 py-3 text-sm font-bold text-forest"
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Main page content */}
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
    </div>
  );
}
