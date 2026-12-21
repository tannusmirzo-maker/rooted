import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-motion";
import { prisma } from "@/lib/prisma";
import { calculateAgeYears, formatDateInput } from "@/lib/format";
import { TreePassportForm } from "@/components/TreePassportForm";
import type {
  DiebackLevel,
  HealthClass,
  IrrigationMethod,
  LeafCondition,
  PlantingMethod,
  SoilCondition,
  SurvivalStatus,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AddTreeUpdatePage({
  params,
}: {
  params: Promise<{ treeCode: string }>;
}) {
  const { treeCode } = await params;

  const [tree, species] = await Promise.all([
    prisma.tree.findUnique({
      where: { treeCode: treeCode.trim().toUpperCase() },
      include: {
        species: true,
        updates: {
          orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
          take: 1,
        },
      },
    }),
    prisma.species.findMany({
      select: { id: true, code: true, scientificName: true, commonName: true },
      orderBy: { commonName: "asc" },
    }),
  ]);

  if (!tree || tree.updates.length === 0) {
    notFound();
  }

  const prev = tree.updates[0];
  const todayStr = new Date().toISOString().slice(0, 10);
  const plantedStr = formatDateInput(prev.plantedAt);

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <Link data-motion-icon-group
          href={`/admin/trees/${tree.treeCode}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {tree.treeCode}
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold text-forest sm:text-4xl">
          Add Update: {tree.treeCode}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Pre-filled with the last recorded visit ({formatDateInput(prev.recordedAt)}).
          Only change what changed today!
        </p>
      </div>

      <TreePassportForm
        mode="update"
        treeCode={tree.treeCode}
        species={species}
        initialValues={{
          recordedAt: todayStr,
          speciesId: prev.speciesId,
          survivalStatus: prev.survivalStatus as SurvivalStatus,
          plantedAt: plantedStr,
          ageYears: calculateAgeYears(prev.plantedAt, new Date()),
          heightM: prev.heightM !== null ? String(prev.heightM) : "",
          latitude: prev.latitude,
          longitude: prev.longitude,
          parkZone: tree.parkZone ?? "",
          areaDescription: prev.areaDescription,
          plantingMethod: prev.plantingMethod as PlantingMethod,
          irrigationMethod: prev.irrigationMethod as IrrigationMethod,
          crownHeightM: prev.crownHeightM !== null ? String(prev.crownHeightM) : "",
          crownWidthM: prev.crownWidthM !== null ? String(prev.crownWidthM) : "",
          trunkCircumferenceCm:
            prev.trunkCircumferenceCm !== null ? String(prev.trunkCircumferenceCm) : "",
          leafCondition: prev.leafCondition as LeafCondition,
          diseaseOrPests: prev.diseaseOrPests,
          diseaseOrPestsNote: prev.diseaseOrPestsNote ?? "",
          visibleDamage: prev.visibleDamage,
          visibleDamageNote: prev.visibleDamageNote ?? "",
          dieback: prev.dieback as DiebackLevel,
          soilCondition: prev.soilCondition as SoilCondition,
          waterStress: prev.waterStress,
          waterStressNote: prev.waterStressNote ?? "",
          overallHealth: prev.overallHealth as HealthClass,
          notes: "",
        }}
      />
    </div>
  );
}
