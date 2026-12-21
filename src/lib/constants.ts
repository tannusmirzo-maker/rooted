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
    description: "living tree at its recorded location",
    badgeClass: "bg-fill text-forest",
  },
  transplanted: {
    label: "Transplanted",
    shortLabel: "Moved",
    description: "moved alive to a new spot",
    badgeClass: "bg-fill text-forest",
  },
  dead: {
    label: "Dead",
    shortLabel: "Dead",
    description: "no living shoots, bark dry or brittle",
    badgeClass: "bg-fill text-muted",
  },
  removed: {
    label: "Removed",
    shortLabel: "Removed",
    description: "cut down or no longer at this site",
    badgeClass: "bg-alert-soft text-alert-dark",
  },
  unknown: {
    label: "Unknown",
    shortLabel: "Unknown",
    description: "couldn't be confirmed at the last visit",
    badgeClass: "bg-fill text-ink",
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
    color: "#1f7a3f",
    textColor: "#17572e",
    bgSoft: "#e2f1e0",
    borderColor: "#1f7a3f",
    summary: "Healthy canopy, minimal stress, stable soil.",
  },
  fair: {
    label: "Fair",
    code: "F",
    shapeLabel: "Square",
    color: "#a87200",
    textColor: "#754f00",
    bgSoft: "#fbf0d2",
    borderColor: "#a87200",
    summary: "Small problems like yellowing, dry soil or light damage, so keep an eye on it.",
  },
  poor: {
    label: "Poor",
    code: "P",
    shapeLabel: "Diamond",
    color: "#d4581c",
    textColor: "#96370c",
    bgSoft: "#fdeade",
    borderColor: "#d4581c",
    summary: "Clear stress, pests, damage or dieback, so it needs care soon.",
  },
  critical: {
    label: "Critical",
    code: "C",
    shapeLabel: "Triangle",
    color: "#a3182a",
    textColor: "#8a1323",
    bgSoft: "#fbe3e4",
    borderColor: "#a3182a",
    summary: "Severe decline, dead or removed, so it needs a visit right away.",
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
  between_25_50: "25 to 50% of crown",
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
    badgeClass: "bg-alert-soft text-alert-dark",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-fill text-forest",
  },
  accepted: {
    label: "Accepted",
    badgeClass: "bg-fill text-forest",
  },
};

/**
 * Plain-language "how to measure" tips shown beside every form input
 * so students and first-time volunteers collect consistent measurements.
 */
export const MEASUREMENT_TIPS = {
  heightM:
    "Measure from the ground at the base of the trunk to the tip of the tallest branch, using a tape or pole for young trees. For tall trees you can compare with a 1.7 m person standing next to the trunk or use a clinometer app.",
  trunkCircumferenceCm:
    "Wrap a soft measuring tape around the trunk 1.3 m above the ground, about chest height, and write it down in centimeters. If the tree is shorter than 1.3 m, measure halfway up the stem and mention it in the notes.",
  crownHeightM:
    "The height of the leafy part only, from the lowest living branch to the top, in meters.",
  crownWidthM:
    "Stand under the canopy and measure from the outermost branch tip on one side to the tip on the opposite side, in meters. Do it north to south and east to west, then take the average.",
  ageYears:
    "This is worked out from the planting date, but you can change it if you know how old the sapling was when it was planted.",
  coordinates:
    "Tap the exact spot on the map or press 'Use my location' while standing right next to the trunk, anything within 3 to 5 meters is fine.",
  dieback:
    "Look up at the crown in daylight and estimate what fraction of main branches have no living buds or leaves during the growing season.",
  arykNote:
    "An aryk is a traditional Central Asian water channel that carries irrigation water along streets and parks.",
} as const;

export const OVERDUE_DAYS = 60;
