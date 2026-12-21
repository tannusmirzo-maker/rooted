"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HandHeart, House, Info, Map } from "lucide-motion";
import { siteContent } from "@/content/siteContent";
import { Glass } from "./Glass";
import { Mark } from "./Mark";

const LINKS = [
  { href: "/map", label: "Map" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/map", label: "Map", icon: Map },
  { href: "/volunteer", label: "Volunteer", icon: HandHeart },
  { href: "/about", label: "About", icon: Info },
];

export function SiteHeader() {
  const pathname = usePathname();
  // A tree's passport belongs to the map section.
  const current = pathname.startsWith("/trees") ? "/map" : pathname;

  return (
    <>
      <header className="no-print pointer-events-none absolute inset-x-0 top-0 z-40 px-5 pt-4 md:fixed md:px-6">
        <Link
          href="/"
          className={`pointer-events-auto inline-flex min-h-[44px] items-center gap-2 text-lg font-semibold text-forest md:hidden ${
            pathname === "/map" ? "glass -ml-2 rounded-full pl-3 pr-4" : ""
          }`}
        >
          <Mark />
          {siteContent.brand.name}
        </Link>

        <Glass
          as="nav"
          lens
          aria-label="Main"
          className="pointer-events-auto mx-auto hidden h-14 w-fit items-center rounded-full pl-4 pr-1.5 md:flex"
        >
          <Link href="/" className="mr-6 flex items-center gap-2 text-lg font-semibold text-forest-dark">
            <Mark />
            {siteContent.brand.name}
          </Link>
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className="flex h-11 items-center rounded-full px-4 text-[15px] font-medium text-ink transition-colors hover:bg-white/40 aria-[current]:bg-white/75"
            >
              {label}
            </Link>
          ))}
        </Glass>
      </header>

      <Glass
        as="nav"
        aria-label="Main"
        className="no-print !fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-[84px] z-40 flex h-[62px] rounded-full p-1 md:!hidden"
      >
        {TABS.map(({ href, label, icon: Icon }) => (
          <Link data-motion-icon-group
            key={href}
            href={href}
            aria-current={current === href ? "page" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium text-ink/80 transition-colors aria-[current]:bg-white/75 aria-[current]:text-forest"
          >
            <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </Glass>
    </>
  );
}
