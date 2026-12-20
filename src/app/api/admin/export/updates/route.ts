import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/csv";
import { formatDateInput } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const treeCodeParam = request.nextUrl.searchParams.get("treeCode")?.trim().toUpperCase();

  const updates = await prisma.treeUpdate.findMany({
    where: treeCodeParam ? { tree: { treeCode: treeCodeParam } } : undefined,
    include: {
      tree: { select: { treeCode: true, parkZone: true } },
      species: { select: { code: true, scientificName: true, commonName: true } },
      author: { select: { fullName: true, adminCode: true } },
      _count: { select: { photos: true } },
    },
    orderBy: [{ tree: { treeCode: "asc" } }, { recordedAt: "asc" }, { id: "asc" }],
  });

  const csv = buildCsv(
    [
      "Update ID",
      "Tree ID",
      "Update Date",
      "Species Code",
      "Scientific Name",
      "Common Name",
      "Survival Status",
      "Planted Date",
      "Age (years)",
      "Height (m)",
      "Crown Height (m)",
      "Crown Width (m)",
      "Trunk Circumference 1.3m (cm)",
      "Planting Method",
      "Irrigation Method",
      "Latitude",
      "Longitude",
      "Area Description",
      "Leaf Condition",
      "Disease or Pests",
      "Disease/Pests Note",
      "Visible Damage",
      "Damage Note",
      "Dieback",
      "Soil Condition",
      "Water Stress",
      "Water Stress Note",
      "Suggested Health",
      "Overall Health",
      "Photo Count",
      "Author Name",
      "Author ID",
      "Notes",
    ],
    updates.map((u) => [
      u.id,
      u.tree.treeCode,
      formatDateInput(u.recordedAt),
      u.species.code,
      u.species.scientificName,
      u.species.commonName,
      u.survivalStatus,
      formatDateInput(u.plantedAt),
      u.ageYears,
      u.heightM ?? "",
      u.crownHeightM ?? "",
      u.crownWidthM ?? "",
      u.trunkCircumferenceCm ?? "",
      u.plantingMethod,
      u.irrigationMethod,
      u.latitude,
      u.longitude,
      u.areaDescription,
      u.leafCondition,
      u.diseaseOrPests ? "Yes" : "No",
      u.diseaseOrPestsNote ?? "",
      u.visibleDamage ? "Yes" : "No",
      u.visibleDamageNote ?? "",
      u.dieback,
      u.soilCondition,
      u.waterStress ? "Yes" : "No",
      u.waterStressNote ?? "",
      u.suggestedHealth,
      u.overallHealth,
      u._count.photos,
      u.author.fullName,
      u.author.adminCode,
      u.notes ?? "",
    ])
  );

  const fileName = treeCodeParam
    ? `rooted-updates-${treeCodeParam}.csv`
    : "rooted-updates.csv";

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
