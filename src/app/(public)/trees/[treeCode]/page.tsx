import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Droplets,
  MapPin,
  Ruler,
  Shovel,
  Trees,
} from "lucide-motion";
import { prisma } from "@/lib/prisma";
import {
  DIEBACK_LABELS,
  HEALTH_META,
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
  const plantedYear = tree.plantedAt.getUTCFullYear();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link data-motion-icon-group
          href="/map"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Tashkent Tree Map
        </Link>
        <span className="text-xs font-bold uppercase tracking-wider text-muted">
          Public Tree Passport · {tree.updates.length} recorded{" "}
          {tree.updates.length === 1 ? "visit" : "visits"}
        </span>
      </div>

      {/* Main passport layout */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left column: Printable ID & QR code */}
        <div className="lg:col-span-4 space-y-6">
          <QRCodeCard
            treeCode={tree.treeCode}
            scientificName={tree.species.scientificName}
            commonName={tree.species.commonName}
            plantedYear={plantedYear}
          />

          <ReportProblemForm treeCode={tree.treeCode} />

          <div className="no-print paper-card p-5 space-y-3">
            <h2 className="flex items-center gap-2 text-xl font-bold text-forest">
              <MapPin className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Location
            </h2>
            {tree.parkZone && (
              <p className="text-sm font-bold text-ink">{tree.parkZone}</p>
            )}
            <MiniMapWrapper
              latitude={latest.latitude}
              longitude={latest.longitude}
              health={latestHealth}
              treeCode={tree.treeCode}
            />
            <p className="text-xs text-muted">
              Coordinates: {latest.latitude.toFixed(5)}, {latest.longitude.toFixed(5)}
            </p>
            <p className="text-sm text-ink leading-relaxed">
              {latest.areaDescription}
            </p>
          </div>
        </div>

        {/* Right column: Latest passport record */}
        <div className="no-print lg:col-span-8 space-y-6">
          {/* Header summary */}
          <div className="paper-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <HealthBadge health={latestHealth} />
              <StatusBadge status={latestStatus} />
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-bold text-forest">
                Updated {formatDate(latest.recordedAt)}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold text-forest sm:text-4xl">
              {tree.species.commonName}
              {tree.species.localName ? ` (${tree.species.localName})` : ""}
            </h1>
            <p className="mt-1 text-lg italic text-muted">
              {tree.species.scientificName}
            </p>
            {tree.species.description && (
              <p className="mt-3 text-sm text-ink leading-relaxed">
                {tree.species.description}
              </p>
            )}

            {/* Latest photo gallery */}
            {latest.photos.length > 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {latest.photos.map((photo, idx) => (
                  <figure
                    key={photo.id}
                    className={`overflow-hidden rounded-xl border border-sand-dark bg-cream ${
                      latest.photos.length === 1 ? "sm:col-span-2" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={
                        photo.caption ||
                        `${tree.species.commonName} photo ${idx + 1}`
                      }
                      className="max-h-80 w-full object-cover"
                    />
                    {photo.caption && (
                      <figcaption className="px-3 py-2 text-xs text-muted">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </div>

          {/* Measurements grid */}
          <div className="paper-card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-forest">
              <Ruler className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Latest measurements
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-mint/60 p-4">
                <div className="text-xs font-bold uppercase text-muted">Tree height</div>
                <div className="mt-1 font-serif text-2xl font-bold text-forest">
                  {formatNumber(latest.heightM, "m")}
                </div>
              </div>
              <div className="rounded-xl bg-mint/60 p-4">
                <div className="text-xs font-bold uppercase text-muted">
                  Trunk girth (1.3 m)
                </div>
                <div className="mt-1 font-serif text-2xl font-bold text-forest">
                  {formatNumber(latest.trunkCircumferenceCm, "cm")}
                </div>
              </div>
              <div className="rounded-xl bg-mint/60 p-4">
                <div className="text-xs font-bold uppercase text-muted">Estimated age</div>
                <div className="mt-1 font-serif text-2xl font-bold text-forest">
                  {formatNumber(latest.ageYears, "yrs")}
                </div>
              </div>
              <div className="rounded-xl bg-sand/50 p-4">
                <div className="text-xs font-bold uppercase text-muted">Crown height</div>
                <div className="mt-1 font-serif text-2xl font-bold text-forest">
                  {formatNumber(latest.crownHeightM, "m")}
                </div>
              </div>
              <div className="rounded-xl bg-sand/50 p-4">
                <div className="text-xs font-bold uppercase text-muted">Crown width</div>
                <div className="mt-1 font-serif text-2xl font-bold text-forest">
                  {formatNumber(latest.crownWidthM, "m")}
                </div>
              </div>
              <div className="rounded-xl bg-sand/50 p-4">
                <div className="flex items-center gap-1 text-xs font-bold uppercase text-muted">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Planted
                </div>
                <div className="mt-1 font-serif text-lg font-bold text-forest">
                  {formatDate(latest.plantedAt)}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-sand-dark bg-cream/60 p-4">
                <Shovel className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase text-muted">
                    Planting method
                  </div>
                  <div className="text-sm font-bold text-ink">
                    {PLANTING_METHOD_LABELS[latest.plantingMethod as PlantingMethod] ??
                      latest.plantingMethod}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-sand-dark bg-cream/60 p-4">
                <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-teal-dark" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold uppercase text-muted">
                    Irrigation method
                  </div>
                  <div className="text-sm font-bold text-ink">
                    {IRRIGATION_METHOD_LABELS[latest.irrigationMethod as IrrigationMethod] ??
                      latest.irrigationMethod}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Health checklist summary */}
          <div className="paper-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-2xl font-bold text-forest">
                <Trees className="h-5 w-5 text-forest" aria-hidden="true" />
                Latest health checklist
              </h2>
              <HealthBadge health={latestHealth} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {HEALTH_META[latestHealth]?.summary}
            </p>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Leaf condition</dt>
                <dd className="mt-1 text-ink">
                  {LEAF_CONDITION_LABELS[latest.leafCondition as LeafCondition] ??
                    latest.leafCondition}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Crown dieback</dt>
                <dd className="mt-1 text-ink">
                  {DIEBACK_LABELS[latest.dieback as DiebackLevel] ?? latest.dieback}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Soil around the tree</dt>
                <dd className="mt-1 text-ink">
                  {SOIL_CONDITION_LABELS[latest.soilCondition as SoilCondition] ??
                    latest.soilCondition}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Water stress / drought</dt>
                <dd className="mt-1 text-ink">
                  {latest.waterStress ? (
                    <span className="font-bold text-terracotta-dark">
                      Yes{latest.waterStressNote ? ` — ${latest.waterStressNote}` : ""}
                    </span>
                  ) : (
                    "None noticed"
                  )}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Signs of disease or pests</dt>
                <dd className="mt-1 text-ink">
                  {latest.diseaseOrPests ? (
                    <span className="font-bold text-terracotta-dark">
                      Yes{latest.diseaseOrPestsNote ? ` — ${latest.diseaseOrPestsNote}` : ""}
                    </span>
                  ) : (
                    "None noticed"
                  )}
                </dd>
              </div>
              <div className="rounded-xl border border-sand-dark bg-cream/50 p-3.5">
                <dt className="font-bold text-forest">Visible trunk / root / branch damage</dt>
                <dd className="mt-1 text-ink">
                  {latest.visibleDamage ? (
                    <span className="font-bold text-terracotta-dark">
                      Yes{latest.visibleDamageNote ? ` — ${latest.visibleDamageNote}` : ""}
                    </span>
                  ) : (
                    "None noticed"
                  )}
                </dd>
              </div>
            </dl>

            {latest.notes && (
              <div className="mt-4 rounded-xl border border-forest/20 bg-mint/60 p-4 text-sm text-ink">
                <strong className="text-forest">Field notes:</strong> {latest.notes}
              </div>
            )}
          </div>

          {/* Public timeline (NO author names shown!) */}
          <div className="paper-card p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-forest">Check-up timeline</h2>
            <p className="mt-1 text-sm text-muted">
              A short public history of how this tree has grown over time. (Team member names stay private to admins.)
            </p>
            <ol className="mt-5 space-y-4">
              {tree.updates.map((u, idx) => (
                <li
                  key={u.id}
                  className="rounded-xl border border-sand-dark bg-cream/60 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-forest">
                      {formatDate(u.recordedAt)}
                      {idx === 0 && (
                        <span className="ml-2 rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold uppercase text-cream">
                          Latest
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <HealthBadge health={u.overallHealth as HealthClass} />
                      <StatusBadge status={u.survivalStatus as SurvivalStatus} />
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    Height: <strong className="text-ink">{formatNumber(u.heightM, "m")}</strong>
                    {" · "}
                    Trunk: <strong className="text-ink">{formatNumber(u.trunkCircumferenceCm, "cm")}</strong>
                    {" · "}
                    Crown width: <strong className="text-ink">{formatNumber(u.crownWidthM, "m")}</strong>
                  </p>
                  {u.notes && (
                    <p className="mt-2 text-sm text-ink">{u.notes}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
