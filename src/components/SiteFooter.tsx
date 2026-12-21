import Link from "next/link";
import { Sprout } from "lucide-motion";
import { siteContent } from "@/content/siteContent";

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto border-t-4 border-terracotta bg-forest text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cream/15 text-cream">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-serif text-2xl font-bold text-cream">
              {siteContent.brand.name}
            </span>
          </div>
          <p className="mt-3 text-sm text-cream/85 leading-relaxed">
            {siteContent.brand.tagline}
          </p>
          <p className="mt-2 text-xs text-cream/70">
            {siteContent.brand.inspirationNote}
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-sand">
            Explore
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-cream/90">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            <li><Link href="/map" className="hover:underline">Interactive Tree Map</Link></li>
            <li><Link href="/about" className="hover:underline">About Frozen Horse House</Link></li>
            <li><Link href="/volunteer" className="hover:underline">Volunteer Form</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-bold uppercase tracking-widest text-sand">
            For the team
          </h3>
          <p className="mt-3 text-sm text-cream/85">
            {siteContent.footer.note}
          </p>
          <p className="mt-2 text-xs text-cream/75">
            {siteContent.footer.publicPrivacyLine}
          </p>
          <Link
            href="/admin"
            className="mt-4 inline-block rounded-lg border border-cream/35 px-3.5 py-2 text-xs font-bold text-cream transition hover:bg-cream hover:text-forest"
          >
            Open Admin Portal →
          </Link>
        </div>
      </div>
    </footer>
  );
}
