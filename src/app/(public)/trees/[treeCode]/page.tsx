import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  DIEBACK_LABELS,
  IRRIGATION_METHOD_LABELS,
  LEAF_CONDITION_LABELS,
  PLANTING_METHOD_LABELS,
  SOIL_CONDITION_LABELS,
  type DiebackLevel,
  type HealthClass,
  type IrrigationMethod,
  type LeafCondition,
  type PlantingMethod,
  type SoilCondition,
  type SurvivalStatus,
} from "@/lib/constants";
import { formatDate, formatNumber } from "@/lib/format";
import { HealthBadge, StatusBadge } from "@/components/Badges";
import { QRCodeCard } from "@/components/QRCodeCard";
import { MiniMapWrapper } from "@/components/MiniMapWrapper";
import { ReportProblemForm } from "@/components/ReportProblemForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ treeCode: string }>;
}): Promise<Metadata> {
  const { treeCode } = await params;
  return { title: treeCode.trim().toUpperCase() };
}

export default async function PublicTreePassportPage({
  params,
}: {
  params: Promise<{ treeCode: string }>;
}) {
  const { treeCode } = await params;
  const tree = await prisma.tree.findUnique({
    where: { treeCode: treeCode.trim().toUpperCase() },
    include: {
      species: true,
      // Explicitly NO author data selected on the public passport page!
      updates: {
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          recordedAt: true,
          survivalStatus: true,
          plantedAt: true,
          ageYears: true,
          heightM: true,
          latitude: true,
          longitude: true,
          areaDescription: true,
          plantingMethod: true,
          irrigationMethod: true,
          crownHeightM: true,
          crownWidthM: true,
          trunkCircumferenceCm: true,
          leafCondition: true,
          diseaseOrPests: true,
          diseaseOrPestsNote: true,
          visibleDamage: true,
          visibleDamageNote: true,
          dieback: true,
          soilCondition: true,
          waterStress: true,
          waterStressNote: true,
          overallHealth: true,
          notes: true,
          photos: {
            orderBy: { id: "asc" },
            select: { id: true, url: true, caption: true, isDemo: true },
          },
        },
      },
    },
  });

  if (!tree || tree.updates.length === 0) {
    notFound();
  }

  const latest = tree.updates[0];
  const latestHealth = latest.overallHealth as HealthClass;
  const latestStatus = latest.survivalStatus as SurvivalStatus;
  const [hero, ...rest] = latest.photos;

  const measurements = [
    ["Height", formatNumber(latest.heightM, "m")],
    ["Trunk, at 1.3 m", formatNumber(latest.trunkCircumferenceCm, "cm")],
    ["Crown width", formatNumber(latest.crownWidthM, "m")],
    ["Age", formatNumber(latest.ageYears, "yrs")],
  ];

  const problem = (label: string, found: boolean, note: string | null) => ({
    label,
    value: found ? note || "Yes" : "None seen",
    bad: found,
  });
  const condition: { label: string; value: string; bad?: boolean }[] = [
    { label: "Leaves", value: LEAF_CONDITION_LABELS[latest.leafCondition as LeafCondition] ?? latest.leafCondition },
    { label: "Dead branches", value: DIEBACK_LABELS[latest.dieback as DiebackLevel] ?? latest.dieback },
    { label: "Soil", value: SOIL_CONDITION_LABELS[latest.soilCondition as SoilCondition] ?? latest.soilCondition },
    problem("Water stress", latest.waterStress, latest.waterStressNote),
    problem("Disease or pests", latest.diseaseOrPests, latest.diseaseOrPestsNote),
    problem("Damage", latest.visibleDamage, latest.visibleDamageNote),
    { label: "Crown height", value: formatNumber(latest.crownHeightM, "m") },
    {
      label: "Watering",
      value: IRRIGATION_METHOD_LABELS[latest.irrigationMethod as IrrigationMethod] ?? latest.irrigationMethod,
    },
    {
      label: "Planted",
      value: `${formatDate(latest.plantedAt)}, ${(PLANTING_METHOD_LABELS[latest.plantingMethod as PlantingMethod] ?? latest.plantingMethod).toLowerCase()}`,
    },
  ];

  return (
    <div className="wrap page">
      <Link href="/map" className="no-print link text-[15px]">
        Back to the map
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="no-print min-w-0">
          <header className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
            {hero && (
              <figure className="sm:order-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hero.url}
                  alt={hero.caption || tree.species.commonName}
                  className="aspect-[4/3] w-full rounded-3xl object-cover"
                />
                {hero.caption && <figcaption className="mt-2 text-sm text-muted">{hero.caption}</figcaption>}
              </figure>
            )}
            <div>
              <h1 className="title">{tree.species.commonName}</h1>
              <p className="mt-2 text-lg text-muted">
                {tree.species.scientificName}
                {tree.species.localName ? `, ${tree.species.localName}` : ""}
              </p>
              <p className="mt-5 flex flex-wrap gap-1.5">
                <HealthBadge health={latestHealth} />
                <StatusBadge status={latestStatus} />
              </p>
              <p className="mt-3 text-[15px] text-muted">Last checked {formatDate(latest.recordedAt)}</p>
            </div>
          </header>

          {rest.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {rest.map((photo) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={photo.id}
                  src={photo.url}
                  alt={photo.caption || tree.species.commonName}
                  loading="lazy"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          )}

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-y border-line py-7 sm:grid-cols-4">
            {measurements.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="text-[15px] text-muted">{label}</dt>
                <dd className="text-3xl font-semibold text-forest" style={{ letterSpacing: "-0.03em" }}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {latest.notes && <p className="mt-8 max-w-prose text-xl leading-relaxed">{latest.notes}</p>}

          <section className="mt-12">
            <h2 className="heading">Condition</h2>
            <dl className="mt-4 border-t border-line">
              {condition.map(({ label, value, bad }) => (
                <div key={label} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[13rem_1fr]">
                  <dt className="text-muted">{label}</dt>
                  <dd className={bad ? "font-medium text-alert-dark" : ""}>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="mt-12">
            <h2 className="heading">Check-ups</h2>
            <ol className="mt-4 border-t border-line">
              {tree.updates.map((u) => (
                <li key={u.id} className="grid gap-x-6 gap-y-1.5 border-b border-line py-4 sm:grid-cols-[13rem_1fr]">
                  <div>
                    <p className="font-medium">{formatDate(u.recordedAt)}</p>
                    <p className="text-[15px] text-muted">
                      {formatNumber(u.heightM, "m")} tall, {formatNumber(u.trunkCircumferenceCm, "cm")} trunk
                    </p>
                  </div>
                  <div>
                    <HealthBadge health={u.overallHealth as HealthClass} />
                    {u.notes && <p className="mt-1.5">{u.notes}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {tree.species.description && (
            <section className="mt-12">
              <h2 className="heading">About the species</h2>
              <p className="mt-3 max-w-prose text-muted">{tree.species.description}</p>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <QRCodeCard
            treeCode={tree.treeCode}
            scientificName={tree.species.scientificName}
            commonName={tree.species.commonName}
            plantedYear={tree.plantedAt.getUTCFullYear()}
          />
          <ReportProblemForm treeCode={tree.treeCode} />
          <section className="no-print overflow-hidden rounded-3xl bg-surface">
            <MiniMapWrapper
              latitude={latest.latitude}
              longitude={latest.longitude}
              health={latestHealth}
              treeCode={tree.treeCode}
            />
            <div className="p-5">
              <h2 className="text-xl">{tree.parkZone ?? "Location"}</h2>
              <p className="mt-1 text-[15px] text-muted">{latest.areaDescription}</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${latest.latitude},${latest.longitude}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                className="link mt-3 inline-block text-[15px]"
              >
                Walk there
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
