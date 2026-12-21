"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChartColumn,
  Flag,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  CirclePlus,
  QrCode,
  Trees,
  Users,
  UserCheck,
  X,
} from "lucide-motion";
import { Glass } from "./Glass";
import { Mark } from "./Mark";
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
    { href: "/admin/trees/new", label: "Register a tree", icon: CirclePlus, exact: true },
    { href: "/admin/analysis", label: "Analysis", icon: ChartColumn, exact: false },
    { href: "/admin/reports", label: "Reports", icon: Flag, exact: false },
    { href: "/admin/qr-tags", label: "QR tags", icon: QrCode, exact: false },
    { href: "/admin/volunteers", label: "Volunteers", icon: UserCheck, exact: false },
    { href: "/admin/species", label: "Species", icon: Leaf, exact: false },
    ...(admin.role === "coordinator"
      ? [{ href: "/admin/team", label: "Team", icon: Users, exact: false }]
      : []),
  ];

  const isActive = (item: { href: string; exact: boolean }) =>
    item.exact
      ? pathname === item.href
      : pathname.startsWith(item.href) && !(item.href === "/admin/trees" && pathname === "/admin/trees/new");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <Glass className="glass-solid mx-auto flex h-14 max-w-7xl items-center justify-between rounded-full pl-2 pr-1.5 lg:pl-5">
          <div className="flex items-center gap-1">
            <button data-motion-icon-group
              type="button"
              onClick={() => setNavOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-forest-dark/[0.07] lg:hidden"
              aria-expanded={navOpen}
              aria-label={navOpen ? "Close menu" : "Open menu"}
            >
              {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/admin" className="flex items-center gap-2 text-lg font-semibold text-forest-dark">
              <Mark />
              Rooted <span className="hidden font-normal text-muted sm:inline">team</span>
            </Link>
          </div>

          <div className="flex items-center gap-1 text-[15px]">
            <span className="mr-3 hidden sm:inline">
              {admin.fullName}
              <span className="text-muted">, {(ADMIN_ROLE_LABELS[admin.role] ?? admin.role).toLowerCase()}</span>
            </span>
            <Link href="/map" className="hidden h-11 items-center rounded-full px-4 font-medium hover:bg-forest-dark/[0.07] md:flex">
              Public site
            </Link>
            <button data-motion-icon-group
              type="button"
              onClick={handleLogout}
              className="flex h-11 items-center gap-2 rounded-full bg-forest-dark/[0.07] px-4 font-medium transition hover:bg-forest-dark/[0.12]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </Glass>

        {navOpen && (
          <Glass
            as="nav"
            aria-label="Admin"
            className="glass-solid !absolute inset-x-3 top-[76px] grid grid-cols-2 gap-1 rounded-[28px] p-2.5 sm:inset-x-6 lg:!hidden"
          >
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <Link data-motion-icon-group
                  key={item.href}
                  href={item.href}
                  onClick={() => setNavOpen(false)}
                  aria-current={isActive(item) ? "page" : undefined}
                  className="flex min-h-[48px] items-center gap-2.5 rounded-full px-4 text-[15px] font-medium aria-[current]:bg-forest aria-[current]:text-white"
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </Glass>
        )}
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-6 sm:px-6 lg:py-8">
        <aside className="no-print hidden w-48 shrink-0 lg:block">
          <nav aria-label="Admin" className="sticky top-24 space-y-0.5">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <Link data-motion-icon-group
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item) ? "page" : undefined}
                  className="flex h-11 items-center gap-3 rounded-full px-4 text-[15px] font-medium text-ink transition-colors hover:bg-fill aria-[current]:bg-forest aria-[current]:text-white"
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
    </div>
  );
}
