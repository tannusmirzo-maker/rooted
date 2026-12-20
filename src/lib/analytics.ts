import { prisma } from "./prisma";
import {
  HEALTH_CLASSES,
  IRRIGATION_METHODS,
  IRRIGATION_METHOD_LABELS,
  OVERDUE_DAYS,
  PLANTING_METHODS,
  PLANTING_METHOD_LABELS,
  SURVIVAL_STATUSES,
  type HealthClass,
  type IrrigationMethod,
  type PlantingMethod,
  type SurvivalStatus,
} from "./constants";
import { daysSince } from "./format";

export interface TreeSnapshot {
  id: number;
  treeCode: string;
  parkZone: string | null;
  plantedAt: Date;
  species: {
    id: number;
    code: string;
    scientificName: string;
    commonName: string;
    localName: string | null;
  };
  latestUpdate: {
    id: number;
    recordedAt: Date;
    survivalStatus: SurvivalStatus;
    ageYears: number;
    heightM: number | null;
    latitude: number;
    longitude: number;
    areaDescription: string;
    plantingMethod: PlantingMethod;
    irrigationMethod: IrrigationMethod;
    crownHeightM: number | null;
    crownWidthM: number | null;
    trunkCircumferenceCm: number | null;
    leafCondition: string;
    diseaseOrPests: boolean;
    diseaseOrPestsNote: string | null;
    visibleDamage: boolean;
    visibleDamageNote: string | null;
    dieback: string;
    soilCondition: string;
    waterStress: boolean;
    waterStressNote: string | null;
    suggestedHealth: HealthClass;
    overallHealth: HealthClass;
    notes: string | null;
    photoUrl: string | null;
    photoCaption: string | null;
    authorName?: string;
    authorCode?: string;
  };
  updateCount: number;
  daysSinceUpdate: number;
  needsAttention: boolean;
  attentionReasons: string[];
}

function isLivingStatus(status: string): boolean {
  return status === "alive" || status === "transplanted";
}

/**
 * Loads all trees with their latest update (and optional admin author details
 * ONLY when `includeAuthor` is true for authenticated admin views).
 */
export async function getTreeSnapshots(options?: {
  includeAuthor?: boolean;
}): Promise<TreeSnapshot[]> {
  const includeAuthor = Boolean(options?.includeAuthor);
  const trees = await prisma.tree.findMany({
    include: {
      species: {
        select: {
          id: true,
          code: true,
          scientificName: true,
          commonName: true,
          localName: true,
        },
      },
      _count: { select: { updates: true } },
      updates: {
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        take: 1,
        include: {
          photos: { orderBy: { id: "asc" }, take: 1 },
          ...(includeAuthor
            ? {
                author: {
                  select: { fullName: true, adminCode: true },
                },
              }
            : {}),
        },
      },
    },
    orderBy: { treeCode: "asc" },
  });

  const now = new Date();
  const snapshots: TreeSnapshot[] = [];

  for (const tree of trees) {
    const latest = tree.updates[0];
    if (!latest) continue;

    const ageDays = daysSince(latest.recordedAt, now);
    const attentionReasons: string[] = [];
    const living = isLivingStatus(latest.survivalStatus);

    if (
      living &&
      (latest.overallHealth === "poor" || latest.overallHealth === "critical")
    ) {
      attentionReasons.push(
        `${latest.overallHealth === "critical" ? "Critical" : "Poor"} health`
      );
    }
    if (living && ageDays >= OVERDUE_DAYS) {
      attentionReasons.push(`No update for ${ageDays} days`);
    }
    if (latest.survivalStatus === "unknown") {
      attentionReasons.push("Unknown survival status");
    }

    const latestAuthor =
      includeAuthor && "author" in latest
        ? (latest.author as { fullName: string; adminCode: string })
        : undefined;

    snapshots.push({
      id: tree.id,
      treeCode: tree.treeCode,
      parkZone: tree.parkZone,
      plantedAt: tree.plantedAt,
      species: tree.species,
      latestUpdate: {
        id: latest.id,
        recordedAt: latest.recordedAt,
        survivalStatus: latest.survivalStatus as SurvivalStatus,
        ageYears: latest.ageYears,
        heightM: latest.heightM,
        latitude: latest.latitude,
        longitude: latest.longitude,
        areaDescription: latest.areaDescription,
        plantingMethod: latest.plantingMethod as PlantingMethod,
        irrigationMethod: latest.irrigationMethod as IrrigationMethod,
        crownHeightM: latest.crownHeightM,
        crownWidthM: latest.crownWidthM,
        trunkCircumferenceCm: latest.trunkCircumferenceCm,
        leafCondition: latest.leafCondition,
        diseaseOrPests: latest.diseaseOrPests,
        diseaseOrPestsNote: latest.diseaseOrPestsNote,
        visibleDamage: latest.visibleDamage,
        visibleDamageNote: latest.visibleDamageNote,
        dieback: latest.dieback,
        soilCondition: latest.soilCondition,
        waterStress: latest.waterStress,
        waterStressNote: latest.waterStressNote,
        suggestedHealth: latest.suggestedHealth as HealthClass,
        overallHealth: latest.overallHealth as HealthClass,
        notes: latest.notes,
        photoUrl: latest.photos[0]?.url ?? null,
        photoCaption: latest.photos[0]?.caption ?? null,
        ...(latestAuthor
          ? {
              authorName: latestAuthor.fullName,
              authorCode: latestAuthor.adminCode,
            }
          : {}),
      },
      updateCount: tree._count.updates,
      daysSinceUpdate: ageDays,
      needsAttention: attentionReasons.length > 0,
      attentionReasons,
    });
  }

  return snapshots;
}

/**
 * Computes public live stats + monthly progress chart series for the Home page.
 * Returns zero personal data.
 */
export async function getPublicStatsAndProgress() {
  const [snapshots, totalUpdates, totalSpecies] = await Promise.all([
    getTreeSnapshots({ includeAuthor: false }),
    prisma.treeUpdate.count(),
    prisma.species.count(),
  ]);

  const totalTrees = snapshots.length;
  const aliveTrees = snapshots.filter((t) =>
    isLivingStatus(t.latestUpdate.survivalStatus)
  ).length;
  const survivalRate =
    totalTrees > 0 ? Math.round((aliveTrees / totalTrees) * 100) : 0;

  // Build cumulative monthly series from earliest planting date up to the latest date/today.
  const progressSeries: Array<{
    month: string;
    registered: number;
    stillAlive: number;
  }> = [];

  if (snapshots.length > 0) {
    const earliest = snapshots.reduce(
      (min, t) => (t.plantedAt < min ? t.plantedAt : min),
      snapshots[0].plantedAt
    );
    const now = new Date();
    const cursor = new Date(
      Date.UTC(earliest.getUTCFullYear(), earliest.getUTCMonth(), 1)
    );
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    while (cursor <= end) {
      const monthEnd = new Date(
        Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0, 23, 59, 59)
      );
      const registered = snapshots.filter((t) => t.plantedAt <= monthEnd).length;
      const stillAlive = snapshots.filter(
        (t) =>
          t.plantedAt <= monthEnd && isLivingStatus(t.latestUpdate.survivalStatus)
      ).length;

      const label = cursor.toLocaleDateString("en-GB", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      });
      progressSeries.push({ month: label, registered, stillAlive });
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  }

  return {
    totalTrees,
    aliveTrees,
    survivalRate,
    totalSpecies,
    totalUpdates,
    progressSeries,
  };
}

/**
 * Full admin analysis dataset: health & status breakdowns, survival rates by
 * species / planting method / irrigation method, common problems, and at-risk trees.
 */
export async function getAdminAnalysis() {
  const snapshots = await getTreeSnapshots({ includeAuthor: true });
  const total = snapshots.length;

  const byHealth = HEALTH_CLASSES.map((h) => ({
    key: h,
    count: snapshots.filter((t) => t.latestUpdate.overallHealth === h).length,
  }));

  const byStatus = SURVIVAL_STATUSES.map((s) => ({
    key: s,
    count: snapshots.filter((t) => t.latestUpdate.survivalStatus === s).length,
  }));

  const calcSurvivalGroup = (
    label: string,
    items: TreeSnapshot[]
  ): { label: string; total: number; alive: number; rate: number } => {
    const alive = items.filter((t) =>
      isLivingStatus(t.latestUpdate.survivalStatus)
    ).length;
    return {
      label,
      total: items.length,
      alive,
      rate: items.length > 0 ? Math.round((alive / items.length) * 100) : 0,
    };
  };

  // By species
  const speciesMap = new Map<string, TreeSnapshot[]>();
  for (const t of snapshots) {
    const key = t.species.commonName;
    const list = speciesMap.get(key) ?? [];
    list.push(t);
    speciesMap.set(key, list);
  }
  const survivalBySpecies = Array.from(speciesMap.entries())
    .map(([label, items]) => calcSurvivalGroup(label, items))
    .sort((a, b) => b.total - a.total);

  // By planting method
  const survivalByPlanting = PLANTING_METHODS.map((method) =>
    calcSurvivalGroup(
      PLANTING_METHOD_LABELS[method],
      snapshots.filter((t) => t.latestUpdate.plantingMethod === method)
    )
  ).filter((g) => g.total > 0);

  // By irrigation method
  const survivalByIrrigation = IRRIGATION_METHODS.map((method) =>
    calcSurvivalGroup(
      IRRIGATION_METHOD_LABELS[method],
      snapshots.filter((t) => t.latestUpdate.irrigationMethod === method)
    )
  ).filter((g) => g.total > 0);

  // Most common issues on latest updates (living + lost records)
  const problems = [
    {
      label: "Drought / water stress",
      count: snapshots.filter((t) => t.latestUpdate.waterStress).length,
    },
    {
      label: "Disease or pests",
      count: snapshots.filter((t) => t.latestUpdate.diseaseOrPests).length,
    },
    {
      label: "Trunk, root, or branch damage",
      count: snapshots.filter((t) => t.latestUpdate.visibleDamage).length,
    },
    {
      label: "Crown dieback",
      count: snapshots.filter((t) => t.latestUpdate.dieback !== "none").length,
    },
    {
      label: "Compacted / paved soil",
      count: snapshots.filter(
        (t) =>
          t.latestUpdate.soilCondition === "compacted" ||
          t.latestUpdate.soilCondition === "paved_close"
      ).length,
    },
    {
      label: "Dry, cracked, or eroded soil",
      count: snapshots.filter(
        (t) =>
          t.latestUpdate.soilCondition === "dry_cracked" ||
          t.latestUpdate.soilCondition === "eroded"
      ).length,
    },
    {
      label: `Overdue check-up (${OVERDUE_DAYS}+ days)`,
      count: snapshots.filter(
        (t) =>
          isLivingStatus(t.latestUpdate.survivalStatus) &&
          t.daysSinceUpdate >= OVERDUE_DAYS
      ).length,
    },
  ].sort((a, b) => b.count - a.count);

  const atRiskTrees = snapshots
    .filter((t) => t.needsAttention || t.latestUpdate.waterStress || t.latestUpdate.diseaseOrPests)
    .map((t) => {
      const flags = [...t.attentionReasons];
      if (t.latestUpdate.waterStress) flags.push("Water stress");
      if (t.latestUpdate.diseaseOrPests) flags.push("Pests / disease");
      if (t.latestUpdate.visibleDamage) flags.push("Physical damage");
      return {
        treeCode: t.treeCode,
        speciesName: t.species.commonName,
        parkZone: t.parkZone,
        survivalStatus: t.latestUpdate.survivalStatus,
        overallHealth: t.latestUpdate.overallHealth,
        lastUpdated: t.latestUpdate.recordedAt,
        daysSinceUpdate: t.daysSinceUpdate,
        reasons: Array.from(new Set(flags)),
      };
    })
    .sort((a, b) => {
      const rank = { critical: 0, poor: 1, fair: 2, good: 3 };
      return rank[a.overallHealth] - rank[b.overallHealth] || b.daysSinceUpdate - a.daysSinceUpdate;
    });

  const aliveCount = snapshots.filter((t) =>
    isLivingStatus(t.latestUpdate.survivalStatus)
  ).length;

  return {
    total,
    aliveCount,
    overallSurvivalRate: total > 0 ? Math.round((aliveCount / total) * 100) : 0,
    byHealth,
    byStatus,
    survivalBySpecies,
    survivalByPlanting,
    survivalByIrrigation,
    problems,
    atRiskTrees,
  };
}
