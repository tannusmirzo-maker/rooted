"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShieldCheck, Sprout, X } from "lucide-motion";
import { siteContent } from "@/content/siteContent";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/map", label: "Tree Map" },
  { href: "/about", label: "About Us" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-sand-dark bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link data-motion-icon-group
          href="/"
          className="flex items-center gap-2.5 text-forest hover:opacity-90"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-cream shadow-card">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-2xl font-bold tracking-tight">
              {siteContent.brand.name}
            </span>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
              {siteContent.brand.teamName}
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-mint text-forest"
                    : "text-ink hover:bg-sand/70 hover:text-forest"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link data-motion-icon-group
            href="/admin"
            className="ml-2 inline-flex items-center gap-1.5 rounded-xl border border-forest/30 bg-[#fbf7f0] px-3.5 py-2 text-sm font-bold text-forest transition hover:bg-forest hover:text-cream"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button data-motion-icon-group
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-sand-dark bg-[#fbf7f0] text-forest md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-sand-dark bg-[#fbf7f0] px-4 pb-4 pt-2 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-bold ${
                    active ? "bg-mint text-forest" : "text-ink hover:bg-sand/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link data-motion-icon-group
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-base font-bold text-cream"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Team Admin Login
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
