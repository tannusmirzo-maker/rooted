import type {
  DiebackLevel,
  HealthClass,
  LeafCondition,
  SoilCondition,
  SurvivalStatus,
} from "./constants";

export interface HealthChecklistInput {
  survivalStatus: SurvivalStatus;
  leafCondition: LeafCondition;
  diseaseOrPests: boolean;
  visibleDamage: boolean;
  dieback: DiebackLevel;
  soilCondition: SoilCondition;
  waterStress: boolean;
}

export interface HealthSuggestionResult {
  suggested: HealthClass;
  score: number;
  reasons: string[];
}

/**
 * Transparent points-based checklist rubric that suggests an overall health
 * class. Lower score = healthier tree. Admins can always override the result
 * if their on-site judgement differs.
 *
 *   0–1 points -> Good
 *   2–4 points -> Fair
 *   5–7 points -> Poor
 *   8+  points -> Critical
 *   (Dead or removed trees automatically suggest Critical.)
 */
export function suggestOverallHealth(
  input: HealthChecklistInput
): HealthSuggestionResult {
  if (input.survivalStatus === "dead" || input.survivalStatus === "removed") {
    return {
      suggested: "critical",
      score: 10,
      reasons: [
        input.survivalStatus === "dead"
          ? "Tree survival status is marked Dead."
          : "Tree survival status is marked Removed.",
      ],
    };
  }

  let score = 0;
  const reasons: string[] = [];

  // Leaf condition
  switch (input.leafCondition) {
    case "some_yellow_spotted":
      score += 1;
      reasons.push("Some yellow or spotted leaves (+1)");
      break;
    case "many_damaged":
      score += 2;
      reasons.push("Many damaged leaves (+2)");
      break;
    case "leafless_abnormal":
      score += 3;
      reasons.push("Abnormally leafless for the season (+3)");
      break;
    case "leafless_normal":
      reasons.push("Winter dormancy noted (+0)");
      break;
    default:
      break;
  }

  // Crown dieback
  switch (input.dieback) {
    case "under_25":
      score += 1;
      reasons.push("Dieback under 25% (+1)");
      break;
    case "between_25_50":
      score += 2;
      reasons.push("Dieback 25 to 50% (+2)");
      break;
    case "over_50":
      score += 4;
      reasons.push("Dieback over 50% (+4)");
      break;
    default:
      break;
  }

  if (input.diseaseOrPests) {
    score += 2;
    reasons.push("Signs of disease or pests (+2)");
  }

  if (input.visibleDamage) {
    score += 2;
    reasons.push("Visible trunk, root, or branch damage (+2)");
  }

  // Soil condition
  switch (input.soilCondition) {
    case "compacted":
      score += 1;
      reasons.push("Compacted soil (+1)");
      break;
    case "dry_cracked":
      score += 1;
      reasons.push("Dry or cracked soil (+1)");
      break;
    case "eroded":
      score += 1;
      reasons.push("Eroded soil / exposed roots (+1)");
      break;
    case "paved_close":
      score += 2;
      reasons.push("Paving close to trunk (+2)");
      break;
    default:
      break;
  }

  if (input.waterStress) {
    score += 2;
    reasons.push("Drought or water stress (+2)");
  }

  let suggested: HealthClass = "good";
  if (score >= 8) suggested = "critical";
  else if (score >= 5) suggested = "poor";
  else if (score >= 2) suggested = "fair";

  if (reasons.length === 0) {
    reasons.push("No stress indicators reported (0 points).");
  }

  return { suggested, score, reasons };
}
