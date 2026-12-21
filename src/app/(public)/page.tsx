import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  HeartHandshake,
  Leaf,
  MapPin,
  QrCode,
  ShieldAlert,
  Trees,
} from "lucide-motion";
import { siteContent } from "@/content/siteContent";
import { getPublicStatsAndProgress } from "@/lib/analytics";
import { ProjectProgressChart } from "@/components/ProjectProgressChart";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stats = await getPublicStatsAndProgress();

  const stepIcons = [QrCode, ClipboardCheck, ShieldAlert];

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-sand-dark bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="md:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-mint px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-forest">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              {siteContent.home.heroEyebrow}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-forest sm:text-5xl">
              {siteContent.home.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-ink leading-relaxed">
              {siteContent.home.heroDescription}
            </p>
            <p className="mt-3 text-sm font-bold text-terracotta">
              {siteContent.brand.oneLineMission}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link data-motion-icon-group href="/map" className="btn-primary">
                <MapPin className="h-5 w-5" aria-hidden="true" />
                {siteContent.home.primaryCta}
              </Link>
              <Link data-motion-icon-group href="/volunteer" className="btn-secondary">
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                {siteContent.home.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="paper-card overflow-hidden p-3 bg-[#fbf7f0]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/illustrations/hero-park.svg"
                alt="Hand-crafted illustration of trees in a Tashkent park with an aryk stream and hanging tree passport QR tag"
                className="w-full h-auto rounded-xl"
              />
              <p className="mt-2.5 text-center text-xs text-muted">
                Demo field site: Alisher Navoi National Park (Milliy Bog&apos;), Tashkent
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What is a tree passport? 3 simple steps */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-forest sm:text-4xl">
            {siteContent.home.stepsHeading}
          </h2>
          <p className="mt-3 text-base text-muted leading-relaxed">
            {siteContent.home.stepsSubheading}
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {siteContent.home.steps.map((step, idx) => {
            const Icon = stepIcons[idx] ?? Leaf;
            return (
              <div key={step.number} className="paper-card flex flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint text-forest">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-3xl font-bold text-terracotta/55">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-bold text-forest">
                  {step.title}
                </h3>
                <p className="mt-2 text-base text-muted leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Project in numbers (live from SQLite) */}
      <section className="border-y border-sand-dark bg-mint/65">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold text-forest sm:text-4xl">
                {siteContent.home.statsHeading}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {siteContent.home.statsNote}
              </p>
            </div>
            <Link data-motion-icon-group
              href="/map"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
            >
              See every tree on the map
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="paper-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <Trees className="h-4 w-4 text-forest" aria-hidden="true" />
                Trees registered
              </div>
              <div className="mt-2 font-serif text-4xl font-extrabold text-forest sm:text-5xl">
                {stats.totalTrees}
              </div>
            </div>

            <div className="paper-card p-5 sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">
                Trees alive
              </div>
              <div className="mt-2 font-serif text-4xl font-extrabold text-teal-dark sm:text-5xl">
                {stats.survivalRate}%
              </div>
              <p className="mt-1 text-xs text-muted">
                {stats.aliveTrees} of {stats.totalTrees} living (incl. transplanted)
              </p>
            </div>

            <div className="paper-card p-5 sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">
                Species tracked
              </div>
              <div className="mt-2 font-serif text-4xl font-extrabold text-forest sm:text-5xl">
                {stats.totalSpecies}
              </div>
            </div>

            <div className="paper-card p-5 sm:p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-muted">
                Field updates logged
              </div>
              <div className="mt-2 font-serif text-4xl font-extrabold text-terracotta sm:text-5xl">
                {stats.totalUpdates}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project progress chart */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="paper-card p-6 sm:p-8">
          <div className="mb-6 max-w-2xl">
            <h2 className="text-3xl font-bold text-forest">
              {siteContent.home.progressHeading}
            </h2>
            <p className="mt-2 text-base text-muted">
              {siteContent.home.progressDescription}
            </p>
          </div>
          <ProjectProgressChart data={stats.progressSeries} />
        </div>
      </section>

      {/* Volunteer call-to-action */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="rounded-3xl border-2 border-forest bg-forest p-8 text-cream sm:p-10 md:flex md:items-center md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-cream">
              {siteContent.home.ctaBannerTitle}
            </h2>
            <p className="mt-3 text-base text-cream/90 leading-relaxed">
              {siteContent.home.ctaBannerText}
            </p>
          </div>
          <div className="mt-6 flex shrink-0 flex-wrap gap-3 md:mt-0">
            <Link
              href="/volunteer"
              className="btn-accent"
            >
              Become a volunteer
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-xl border-2 border-cream/50 px-5 py-3 text-base font-bold text-cream transition hover:bg-cream hover:text-forest"
            >
              About us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
