import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  CirclePlus,
  TrendingUp,
} from "lucide-motion";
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
import { TreeGrowthCharts } from "@/components/TreeGrowthCharts";
import { MiniMapWrapper } from "@/components/MiniMapWrapper";

export const dynamic = "force-dynamic";

export default async function AdminTreeDetailPage({
  params,
}: {
  params: Promise<{ treeCode: string }>;
}) {
  const { treeCode } = await params;
  const tree = await prisma.tree.findUnique({
    where: { treeCode: treeCode.trim().toUpperCase() },
    include: {
      species: true,
      createdBy: { select: { fullName: true, adminCode: true } },
      updates: {
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        include: {
          species: true,
          author: { select: { fullName: true, adminCode: true, role: true } },
          photos: { orderBy: { id: "asc" } },
        },
      },
    },
  });

  if (!tree || tree.updates.length === 0) {
    notFound();
  }

  const latest = tree.updates[0];
  const chronological = [...tree.updates].reverse();
  const growthSeries = chronological.map((u) => ({
    date: formatDate(u.recordedAt),
    heightM: u.heightM,
    trunkCircumferenceCm: u.trunkCircumferenceCm,
    crownHeightM: u.crownHeightM,
    crownWidthM: u.crownWidthM,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link data-motion-icon-group
            href="/admin/trees"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to all trees
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">
              {tree.treeCode}
            </h1>
            <HealthBadge health={latest.overallHealth as HealthClass} />
            <StatusBadge status={latest.survivalStatus as SurvivalStatus} />
          </div>
          <p className="mt-1 text-base text-ink">
            <strong>{tree.species.commonName}</strong>{" "}
            <span className="italic text-muted">({tree.species.scientificName})</span>
            {tree.parkZone ? ` · ${tree.parkZone}` : ""}
          </p>
          <p className="text-xs text-muted">
            Registered by {tree.createdBy.fullName} ({tree.createdBy.adminCode}) ·{" "}
            {tree.updates.length} updates logged
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link data-motion-icon-group
            href={`/trees/${tree.treeCode}`}
            className="btn-secondary py-2 px-3.5 text-sm"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Public view
          </Link>
          <a data-motion-icon-group
            href={`/api/admin/export/updates?treeCode=${encodeURIComponent(tree.treeCode)}`}
            className="btn-secondary py-2 px-3.5 text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            CSV history
          </a>
          <Link data-motion-icon-group
            href={`/admin/trees/${tree.treeCode}/update`}
            className="btn-primary py-2 px-4 text-sm"
          >
            <CirclePlus className="h-4 w-4" aria-hidden="true" />
            Add update
          </Link>
        </div>
      </div>

      {/* Top row: QR tag + Location + Health history strip */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <QRCodeCard
            treeCode={tree.treeCode}
            scientificName={tree.species.scientificName}
            commonName={tree.species.commonName}
            plantedYear={tree.plantedAt.getUTCFullYear()}
          />
        </div>

        <div className="no-print lg:col-span-8 space-y-5">
          <div className="paper-card p-5 sm:p-6 space-y-3">
            <h2 className="text-xl font-bold text-forest">Current location & setup</h2>
            <MiniMapWrapper
              latitude={latest.latitude}
              longitude={latest.longitude}
              health={latest.overallHealth as HealthClass}
              treeCode={tree.treeCode}
            />
            <div className="grid gap-3 text-sm sm:grid-cols-3 pt-1">
              <div className="rounded-xl bg-cream/70 p-3">
                <span className="text-xs font-bold uppercase text-muted block">Planting</span>
                <span className="font-bold text-ink">
                  {PLANTING_METHOD_LABELS[latest.plantingMethod as PlantingMethod]}
                </span>
              </div>
              <div className="rounded-xl bg-cream/70 p-3">
                <span className="text-xs font-bold uppercase text-muted block">Irrigation</span>
                <span className="font-bold text-ink">
                  {IRRIGATION_METHOD_LABELS[latest.irrigationMethod as IrrigationMethod]}
                </span>
              </div>
              <div className="rounded-xl bg-cream/70 p-3">
                <span className="text-xs font-bold uppercase text-muted block">Coordinates</span>
                <span className="font-mono text-xs font-bold text-ink">
                  {latest.latitude.toFixed(5)}, {latest.longitude.toFixed(5)}
                </span>
              </div>
            </div>
            <p className="text-sm text-ink">{latest.areaDescription}</p>
          </div>

          <div className="paper-card p-5">
            <h2 className="text-lg font-bold text-forest mb-3">Health history</h2>
            <div className="flex flex-wrap items-center gap-2">
              {chronological.map((u, idx) => (
                <div
                  key={u.id}
                  className="flex items-center gap-2 rounded-xl border border-sand-dark bg-cream/60 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-muted">{formatDate(u.recordedAt)}</span>
                  <HealthBadge health={u.overallHealth as HealthClass} />
                  {idx < chronological.length - 1 && (
                    <span className="text-muted">→</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Growth charts */}
      <section className="no-print paper-card p-5 sm:p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-2xl font-bold text-forest">
          <TrendingUp className="h-5 w-5 text-teal-dark" aria-hidden="true" />
          Growth over time
        </h2>
        <TreeGrowthCharts data={growthSeries} />
      </section>

      {/* Full admin update history (includes author info!) */}
      <section className="no-print space-y-4">
        <h2 className="text-2xl font-bold text-forest">
          All past updates ({tree.updates.length})
        </h2>

        {tree.updates.map((u, idx) => (
          <article key={u.id} className="paper-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-xl font-bold text-forest">
                    {formatDate(u.recordedAt)}
                  </span>
                  {idx === 0 && (
                    <span className="rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-bold uppercase text-cream">
                      Latest
                    </span>
                  )}
                  <HealthBadge health={u.overallHealth as HealthClass} />
                  <StatusBadge status={u.survivalStatus as SurvivalStatus} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  Recorded by <strong className="text-forest">{u.author.fullName}</strong> (
                  {u.author.adminCode}) · Suggested by checklist:{" "}
                  <strong className="uppercase">{u.suggestedHealth}</strong>
                  {u.suggestedHealth !== u.overallHealth ? " (overridden)" : ""}
                </p>
              </div>
              <div className="text-xs font-bold text-ink">
                {u.species.commonName} · Age {formatNumber(u.ageYears, "yrs")}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
              <div className="rounded-lg bg-mint/55 p-3">
                <div className="text-xs text-muted">Height</div>
                <div className="font-bold text-forest">{formatNumber(u.heightM, "m")}</div>
              </div>
              <div className="rounded-lg bg-mint/55 p-3">
                <div className="text-xs text-muted">Trunk (1.3 m)</div>
                <div className="font-bold text-forest">
                  {formatNumber(u.trunkCircumferenceCm, "cm")}
                </div>
              </div>
              <div className="rounded-lg bg-sand/50 p-3">
                <div className="text-xs text-muted">Crown height</div>
                <div className="font-bold text-forest">{formatNumber(u.crownHeightM, "m")}</div>
              </div>
              <div className="rounded-lg bg-sand/50 p-3">
                <div className="text-xs text-muted">Crown width</div>
                <div className="font-bold text-forest">{formatNumber(u.crownWidthM, "m")}</div>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs text-ink">
              <div>
                <strong>Leaves:</strong>{" "}
                {LEAF_CONDITION_LABELS[u.leafCondition as LeafCondition] ?? u.leafCondition}
              </div>
              <div>
                <strong>Dieback:</strong>{" "}
                {DIEBACK_LABELS[u.dieback as DiebackLevel] ?? u.dieback}
              </div>
              <div>
                <strong>Soil:</strong>{" "}
                {SOIL_CONDITION_LABELS[u.soilCondition as SoilCondition] ?? u.soilCondition}
              </div>
              <div>
                <strong>Disease / pests:</strong>{" "}
                {u.diseaseOrPests
                  ? `Yes${u.diseaseOrPestsNote ? ` — ${u.diseaseOrPestsNote}` : ""}`
                  : "No"}
              </div>
              <div>
                <strong>Damage:</strong>{" "}
                {u.visibleDamage
                  ? `Yes${u.visibleDamageNote ? ` — ${u.visibleDamageNote}` : ""}`
                  : "No"}
              </div>
              <div>
                <strong>Water stress:</strong>{" "}
                {u.waterStress
                  ? `Yes${u.waterStressNote ? ` — ${u.waterStressNote}` : ""}`
                  : "No"}
              </div>
            </div>

            {u.notes && (
              <p className="rounded-xl border border-sand-dark bg-cream/65 p-3.5 text-sm text-ink">
                <strong>Notes:</strong> {u.notes}
              </p>
            )}

            {u.photos.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3">
                {u.photos.map((photo) => (
                  <figure
                    key={photo.id}
                    className="overflow-hidden rounded-xl border border-sand-dark bg-cream"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.caption || `Photo for ${tree.treeCode}`}
                      className="h-44 w-full object-cover"
                    />
                    {photo.caption && (
                      <figcaption className="px-2.5 py-1.5 text-[11px] text-muted truncate">
                        {photo.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
