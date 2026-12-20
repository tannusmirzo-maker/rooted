import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getTreeSnapshots } from "@/lib/analytics";
import { buildCsv } from "@/lib/csv";
import { formatDateInput } from "@/lib/format";
import {
  IRRIGATION_METHOD_LABELS,
  PLANTING_METHOD_LABELS,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const trees = await getTreeSnapshots({ includeAuthor: true });

  const csv = buildCsv(
    [
      "Tree ID",
      "Species Code",
      "Scientific Name",
      "Common Name",
      "Park Zone",
      "Planted Date",
      "Survival Status",
      "Overall Health",
      "Suggested Health",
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
      "Disease/Pests",
      "Visible Damage",
      "Dieback",
      "Soil Condition",
      "Water Stress",
      "Last Update Date",
      "Days Since Update",
      "Needs Attention",
      "Attention Reasons",
      "Total Updates",
      "Last Updated By",
      "Notes",
    ],
    trees.map((t) => [
      t.treeCode,
      t.species.code,
      t.species.scientificName,
      t.species.commonName,
      t.parkZone ?? "",
      formatDateInput(t.plantedAt),
      t.latestUpdate.survivalStatus,
      t.latestUpdate.overallHealth,
      t.latestUpdate.suggestedHealth,
      t.latestUpdate.ageYears,
      t.latestUpdate.heightM ?? "",
      t.latestUpdate.crownHeightM ?? "",
      t.latestUpdate.crownWidthM ?? "",
      t.latestUpdate.trunkCircumferenceCm ?? "",
      PLANTING_METHOD_LABELS[t.latestUpdate.plantingMethod],
      IRRIGATION_METHOD_LABELS[t.latestUpdate.irrigationMethod],
      t.latestUpdate.latitude,
      t.latestUpdate.longitude,
      t.latestUpdate.areaDescription,
      t.latestUpdate.leafCondition,
      t.latestUpdate.diseaseOrPests ? "Yes" : "No",
      t.latestUpdate.visibleDamage ? "Yes" : "No",
      t.latestUpdate.dieback,
      t.latestUpdate.soilCondition,
      t.latestUpdate.waterStress ? "Yes" : "No",
      formatDateInput(t.latestUpdate.recordedAt),
      t.daysSinceUpdate,
      t.needsAttention ? "Yes" : "No",
      t.attentionReasons.join("; "),
      t.updateCount,
      t.latestUpdate.authorName
        ? `${t.latestUpdate.authorName} (${t.latestUpdate.authorCode})`
        : "",
      t.latestUpdate.notes ?? "",
    ])
  );

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rooted-trees.csv"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
