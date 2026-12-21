import { headers } from "next/headers";
import Link from "next/link";
import QRCode from "qrcode";
import { siteContent } from "@/content/siteContent";
import { getPublicStatsAndProgress, getTreeSnapshots, type TreeSnapshot } from "@/lib/analytics";
import { HEALTH_CLASSES, HEALTH_META } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { speciesArt } from "@/lib/speciesArt";
import { HealthBadge, HealthShape } from "@/components/Badges";
import { Glass } from "@/components/Glass";
import { ProjectProgressChart } from "@/components/ProjectProgressChart";

export const dynamic = "force-dynamic";

const copy = siteContent.home;

/** The healthy tree we have followed longest makes the best example. */
function pickExample(trees: TreeSnapshot[]): TreeSnapshot | undefined {
  const healthy = trees.filter(
    (t) => t.latestUpdate.survivalStatus === "alive" && t.latestUpdate.overallHealth === "good"
  );
  return (healthy.length ? healthy : trees)
    .slice()
    .sort((a, b) => b.updateCount - a.updateCount || a.plantedAt.getTime() - b.plantedAt.getTime())[0];
}

export default async function HomePage() {
  const [stats, trees, species] = await Promise.all([
    getPublicStatsAndProgress(),
    getTreeSnapshots({ includeAuthor: false }),
    prisma.species.findMany({ orderBy: { id: "asc" } }),
  ]);

  const example = pickExample(trees);
  const requestHeaders = await headers();
  const origin = `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`;
  const [heights, qr] = example
    ? await Promise.all([
        prisma.treeUpdate.findMany({
          where: { treeId: example.id, heightM: { not: null } },
          orderBy: { recordedAt: "asc" },
          select: { id: true, recordedAt: true, heightM: true },
        }),
        QRCode.toString(`${origin}/trees/${example.treeCode}`, { type: "svg", margin: 0, color: { light: "#0000" } }),
      ])
    : [[], ""];
  const tallest = Math.max(1, ...heights.map((h) => h.heightM ?? 0));

  return (
    <>
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-lawn md:min-h-[min(100svh,900px)] md:justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/illustrations/canopy.svg"
          alt=""
          fetchPriority="high"
          className="absolute inset-x-0 bottom-0 -z-10 h-[56%] w-full object-cover object-[88%_50%] md:inset-0 md:h-full md:object-right"
        />

        <div className="mx-auto w-full max-w-[1400px] px-5 pt-20 sm:px-8 md:pt-16 lg:px-14">
          <div className="max-w-[21rem] md:max-w-[19rem] lg:max-w-[27rem]">
            <h1 className="text-[2.5rem] leading-[1.02] text-forest-dark md:text-[2.75rem] lg:text-6xl" style={{ letterSpacing: "-0.042em" }}>
              {copy.title}
            </h1>
            <p className="mt-4 text-pretty text-lg leading-snug text-forest-dark lg:mt-6 lg:text-xl lg:leading-snug">{copy.intro}</p>
            <div className="mt-6 flex flex-wrap gap-2.5 lg:mt-8">
              <Link href="/map" className="btn-primary">
                {copy.primaryCta}
              </Link>
              <Link href="/volunteer" className="btn-secondary !bg-white/55 hover:!bg-white/80">
                {copy.secondaryCta}
              </Link>
            </div>
          </div>
        </div>

        {example && (
          <Glass
            lens
            className="mx-5 mb-28 mt-auto rounded-[28px] md:!absolute md:bottom-24 md:right-5 md:m-0 md:w-[352px] lg:right-14"
          >
            <Link href={`/trees/${example.treeCode}`} className="block rounded-[28px] p-4 text-ink">
              <span className="flex items-center gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={speciesArt(example.species.code)} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                <span className="min-w-0">
                  <span className="block text-lg font-semibold leading-tight">{example.species.commonName}</span>
                  <span className="block leading-snug">{example.species.scientificName}</span>
                </span>
              </span>
              <span className="mt-3.5 flex items-center justify-between gap-3 text-[15px] font-medium">
                <span className="whitespace-nowrap tabular-nums">{example.treeCode}</span>
                <span>{formatNumber(example.latestUpdate.heightM, "m")}</span>
                <HealthBadge health={example.latestUpdate.overallHealth} />
              </span>
            </Link>
          </Glass>
        )}
      </section>

      <p className="wrap pt-4 text-sm text-muted">
        {copy.pictureCredit}{" "}
        <a href="https://www.openstreetmap.org/copyright" className="underline underline-offset-2 hover:text-ink">
          OpenStreetMap
        </a>
        .
      </p>

      {example && (
        <section className="wrap py-16 md:py-24">
          <h2 className="heading">{copy.stepsHeading}</h2>
          <div className="mt-8 grid gap-10 md:mt-10 md:grid-cols-3 md:gap-8">
            <div>
              <div className="flex h-60 items-center justify-center overflow-hidden rounded-3xl bg-lawn">
                <div className="w-40 -rotate-6 rounded-xl bg-white px-4 pb-3 pt-2.5 shadow-[14px_18px_0_-2px_rgb(44_74_31/0.3)]">
                  <span className="mx-auto mb-2.5 block h-3.5 w-3.5 rounded-full bg-lawn shadow-[inset_1px_2px_0_rgb(44_74_31/0.35)]" />
                  <div className="text-forest-dark [&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} aria-hidden="true" />
                  <p className="mt-2 whitespace-nowrap text-center text-xs font-semibold tabular-nums">{example.treeCode}</p>
                </div>
              </div>
              <h3 className="mt-5 text-xl">{copy.steps.tag.title}</h3>
              <p className="mt-1.5 text-muted">{copy.steps.tag.description}</p>
            </div>

            <div>
              <div className="flex h-60 flex-col rounded-3xl bg-forest p-5 text-white">
                <p className="text-sm text-white/80">Height of {example.treeCode}</p>
                <ol className="mt-3 flex min-h-0 flex-1 items-end gap-2.5">
                  {heights.slice(-4).map((h) => (
                    <li key={h.id} className="flex h-full flex-1 flex-col justify-end text-center">
                      <span className="text-[15px] font-semibold tabular-nums">{formatNumber(h.heightM, "m")}</span>
                      <span
                        className="mt-1.5 rounded-t-lg bg-lawn"
                        style={{ height: `${((h.heightM ?? 0) / tallest) * 58}%` }}
                      />
                      <span className="mt-2 text-[13px] text-white/80">
                        {h.recordedAt.toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" })}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <h3 className="mt-5 text-xl">{copy.steps.check.title}</h3>
              <p className="mt-1.5 text-muted">{copy.steps.check.description}</p>
            </div>

            <div>
              <ul className="flex h-60 flex-col justify-center gap-1 rounded-3xl bg-surface px-6">
                {HEALTH_CLASSES.map((health) => (
                  <li key={health} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                    <HealthShape health={health} size={24} />
                    <span className="font-medium">{HEALTH_META[health].label}</span>
                    <span className="ml-auto text-muted tabular-nums">
                      {trees.filter((t) => t.latestUpdate.overallHealth === health).length}
                    </span>
                  </li>
                ))}
              </ul>
              <h3 className="mt-5 text-xl">{copy.steps.flag.title}</h3>
              <p className="mt-1.5 text-muted">{copy.steps.flag.description}</p>
            </div>
          </div>
        </section>
      )}

      <section className="bg-surface py-16 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <p className="text-[5.5rem] font-semibold leading-[0.85] text-forest md:text-[8rem]" style={{ letterSpacing: "-0.06em" }}>
              {stats.aliveTrees}
              <span className="text-forest/35">/{stats.totalTrees}</span>
            </p>
            <h2 className="heading mt-5">trees are still alive</h2>
            <p className="mt-3 max-w-sm text-muted">
              {stats.totalSpecies} species, {stats.totalUpdates} check-ups so far.
            </p>
          </div>
          <ProjectProgressChart data={stats.progressSeries} />
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <h2 className="heading">{copy.speciesHeading}</h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-10 md:grid-cols-3 md:gap-x-6">
          {species.slice(0, 6).map((sp) => (
            <li key={sp.id}>
              <Link href={`/map?species=${sp.id}`} className="group block">
                <span className="block overflow-hidden rounded-3xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={speciesArt(sp.code)}
                    alt=""
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="font-semibold leading-snug md:text-lg">{sp.localName ?? sp.commonName}</span>
                  <span className="text-muted tabular-nums">
                    {trees.filter((t) => t.species.id === sp.id).length}
                  </span>
                </span>
                <span className="block leading-snug text-[15px] text-muted">{sp.scientificName}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-lawn">
        <div className="wrap flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between md:py-20">
          <div className="max-w-xl">
            <h2 className="heading text-forest-dark">{copy.volunteerTitle}</h2>
            <p className="mt-3 text-lg text-forest-dark">{copy.volunteerText}</p>
          </div>
          <Link href="/volunteer" className="btn-primary self-start md:self-auto">
            {copy.secondaryCta}
          </Link>
        </div>
      </section>
    </>
  );
}
