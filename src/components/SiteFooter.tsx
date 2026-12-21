"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteContent } from "@/content/siteContent";
import { Mark } from "./Mark";

export function SiteFooter() {
  // The map fills the screen; its panel already links everywhere it needs to.
  const onMap = usePathname() === "/map";

  return (
    <footer className={`no-print mt-auto border-t border-line bg-surface ${onMap ? "md:hidden" : ""}`}>
      <div className="wrap flex flex-col gap-6 pb-32 pt-10 text-[15px] text-muted md:flex-row md:items-start md:justify-between md:pb-12">
        <div className="max-w-md">
          <p className="flex items-center gap-2 font-semibold text-forest">
            <Mark className="h-6 w-6" />
            {siteContent.brand.teamName}
          </p>
          <p className="mt-2">{siteContent.footer.note}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:pr-28">
          <Link href="/map" className="py-1 hover:text-ink">Map</Link>
          <Link href="/volunteer" className="py-1 hover:text-ink">Volunteer</Link>
          <Link href="/about" className="py-1 hover:text-ink">About</Link>
          <Link href="/contact" className="py-1 hover:text-ink">Contact</Link>
          <Link href="/admin" className="py-1 hover:text-ink">Team login</Link>
        </nav>
      </div>
    </footer>
  );
}
