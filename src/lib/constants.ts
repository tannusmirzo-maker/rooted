/**
 * Shared enums, labels, accessible symbols, colors, and "how to measure" tips.
 * Keeping these in one place guarantees the map, forms, passport page,
 * charts, and CSV exports all speak the same language.
 */

export const SURVIVAL_STATUSES = [
  "alive",
  "dead",
  "removed",
  "transplanted",
  "unknown",
] as const;
export type SurvivalStatus = (typeof SURVIVAL_STATUSES)[number];

export const SURVIVAL_STATUS_META: Record<
  SurvivalStatus,
  { label: string; shortLabel: string; description: string; badgeClass: string }
> = {
  alive: {
    label: "Alive",
    shortLabel: "Alive",
    description: "Living tree at its recorded location.",
    badgeClass: "bg-mint text-forest border-forest/25",
  },
  transplanted: {
    label: "Transplanted",
    shortLabel: "Moved",
    description: "Moved alive to a new spot (coordinates updated).",
    badgeClass: "bg-[#dff2ef] text-[#1c5e56] border-teal/40",
  },
  dead: {
    label: "Dead",
    shortLabel: "Dead",
    description: "No living shoots, bark dry/brittle; kept in record for learning.",
    badgeClass: "bg-[#ece5d8] text-[#5c4f42] border-[#8b7a68]/40",
  },
  removed: {
    label: "Removed",
    shortLabel: "Removed",
    description: "Cut down, cleared, or no longer present at this site.",
    badgeClass: "bg-[#f3dfd8] text-[#7a3319] border-terracotta/40",
  },
  unknown: {
    label: "Unknown",
    shortLabel: "Unknown",
    description: "Could not confirm status during the last visit.",
    badgeClass: "bg-sand text-ink border-sand-dark",
  },
};

export const HEALTH_CLASSES = ["good", "fair", "poor", "critical"] as const;
export type HealthClass = (typeof HEALTH_CLASSES)[number];

/**
 * Color + shape + letter code for every health class so users never have to
 * rely on color alone (accessibility best practice).
 */
export const HEALTH_META: Record<
  HealthClass,
  {
    label: string;
    code: string;
    shapeLabel: string;
    color: string;
    textColor: string;
    bgSoft: string;
    borderColor: string;
    summary: string;
  }
> = {
  good: {
    label: "Good",
    code: "G",
    shapeLabel: "Circle",
    color: "#1e4636",
    textColor: "#1e4636",
    bgSoft: "#e3ede6",
    borderColor: "#1e4636",
    summary: "Healthy canopy, minimal stress, stable soil.",
  },
  fair: {
    label: "Fair",
    code: "F",
    shapeLabel: "Square",
    color: "#2a9d8f",
    textColor: "#19635a",
    bgSoft: "#dff2ef",
    borderColor: "#2a9d8f",
    summary: "Minor issues (yellowing, dry soil, or small damage). Watch closely.",
  },
  poor: {
    label: "Poor",
    code: "P",
    shapeLabel: "Diamond",
    color: "#b85c38",
    textColor: "#8a3e20",
    bgSoft: "#f7e6de",
    borderColor: "#b85c38",
    summary: "Clear stress, pests, damage, or dieback. Schedule care soon.",
  },
  critical: {
    label: "Critical",
    code: "C",
    shapeLabel: "Triangle",
    color: "#7f291c",
    textColor: "#7f291c",
    bgSoft: "#f3d8d3",
    borderColor: "#7f291c",
    summary: "Severe decline, dead, or removed. Needs urgent review or record close.",
  },
};

export const PLANTING_METHODS = [
  "nursery_sapling",
  "bare_root",
  "transplanted",
  "micro_forest",
  "other",
] as const;
export type PlantingMethod = (typeof PLANTING_METHODS)[number];

export const PLANTING_METHOD_LABELS: Record<PlantingMethod, string> = {
  nursery_sapling: "Nursery sapling (potted/root-ball)",
  bare_root: "Bare-root sapling",
  transplanted: "Transplanted tree",
  micro_forest: "Micro-forest planting (Miyawaki-style)",
  other: "Other",
};

export const IRRIGATION_METHODS = [
  "drip",
  "hand_watering",
  "aryk_channel",
  "rain_only",
  "other",
] as const;
export type IrrigationMethod = (typeof IRRIGATION_METHODS)[number];

export const IRRIGATION_METHOD_LABELS: Record<IrrigationMethod, string> = {
  drip: "Drip irrigation",
  hand_watering: "Hand watering (bucket/hose)",
  aryk_channel: "Aryk channel (traditional ditch)",
  rain_only: "Rain only",
  other: "Other",
};

export const LEAF_CONDITIONS = [
  "healthy",
  "some_yellow_spotted",
  "many_damaged",
  "leafless_normal",
  "leafless_abnormal",
] as const;
export type LeafCondition = (typeof LEAF_CONDITIONS)[number];

export const LEAF_CONDITION_LABELS: Record<LeafCondition, string> = {
  healthy: "Healthy (normal green leaves)",
  some_yellow_spotted: "Some yellow or spotted leaves",
  many_damaged: "Many damaged, curled, or chewed leaves",
  leafless_normal: "Leafless (normal for winter / dormant season)",
  leafless_abnormal: "Leafless (not normal for this season)",
};

export const DIEBACK_OPTIONS = [
  "none",
  "under_25",
  "between_25_50",
  "over_50",
] as const;
export type DiebackLevel = (typeof DIEBACK_OPTIONS)[number];

export const DIEBACK_LABELS: Record<DiebackLevel, string> = {
  none: "None",
  under_25: "Under 25% of crown",
  between_25_50: "25–50% of crown",
  over_50: "Over 50% of crown",
};

export const SOIL_CONDITIONS = [
  "healthy_moist",
  "mulched",
  "compacted",
  "dry_cracked",
  "eroded",
  "paved_close",
] as const;
export type SoilCondition = (typeof SOIL_CONDITIONS)[number];

export const SOIL_CONDITION_LABELS: Record<SoilCondition, string> = {
  healthy_moist: "Healthy & slightly moist",
  mulched: "Covered with mulch / leaves",
  compacted: "Hard / compacted (walked or parked on)",
  dry_cracked: "Very dry or cracked",
  eroded: "Eroded / roots exposed",
  paved_close: "Concrete or asphalt right next to trunk",
};

export const ADMIN_ROLES = [
  "coordinator",
  "local_leader",
  "participant",
  "volunteer",
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  coordinator: "Coordinator",
  local_leader: "Local leader",
  participant: "Project participant",
  volunteer: "Volunteer",
};

export const VOLUNTEER_STATUSES = ["new", "contacted", "accepted"] as const;
export type VolunteerStatus = (typeof VOLUNTEER_STATUSES)[number];

export const VOLUNTEER_STATUS_META: Record<
  VolunteerStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-[#f7e6de] text-[#8a3e20] border-terracotta/40",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-[#dff2ef] text-[#19635a] border-teal/40",
  },
  accepted: {
    label: "Accepted",
    badgeClass: "bg-mint text-forest border-forest/30",
  },
};

/**
 * Plain-language "how to measure" tips shown beside every form input
 * so students and first-time volunteers collect consistent measurements.
 */
export const MEASUREMENT_TIPS = {
  heightM:
    "Measure from the ground at the base of the trunk to the very tip of the tallest branch. For young trees use a tape/pole; for tall trees compare against a 1.7 m person standing beside the trunk or use a phone clinometer app.",
  trunkCircumferenceCm:
    "Wrap a soft measuring tape around the trunk at 1.3 m above the ground (chest height, standard DBH level). Record in centimeters (cm). If the tree is shorter than 1.3 m, measure halfway up the stem and mention it in notes.",
  crownHeightM:
    "Vertical thickness of the leafy part only: from the lowest living branch up to the top of the canopy (in meters).",
  crownWidthM:
    "Stand under the canopy and measure from the outermost branch tip on one side to the tip on the opposite side (average north–south and east–west in meters).",
  ageYears:
    "Calculated automatically from the planting date. You can edit it if you know the sapling's nursery age (for example, planted as a 2-year-old sapling).",
  coordinates:
    "Tap the exact spot on the map or press 'Use my location' while standing right next to the trunk. Accuracy within 3–5 meters is great.",
  dieback:
    "Look up at the crown in daylight and estimate what fraction of main branches have no living buds or leaves during the growing season.",
  arykNote:
    "An aryk is a traditional Central Asian water channel that carries irrigation water along streets and parks.",
} as const;

export const OVERDUE_DAYS = 60;
