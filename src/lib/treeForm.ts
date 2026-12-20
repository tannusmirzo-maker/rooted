import { formBool, parseIsoDate, treeUpdatePayloadSchema } from "./validation";
import { suggestOverallHealth } from "./health";

/**
 * Extracts and validates tree update fields + uploaded photo File objects
 * from a multipart FormData submission.
 */
export function parseTreeFormData(formData: FormData) {
  const raw = {
    recordedAt: String(formData.get("recordedAt") ?? ""),
    speciesId: formData.get("speciesId"),
    survivalStatus: String(formData.get("survivalStatus") ?? "alive"),
    plantedAt: String(formData.get("plantedAt") ?? ""),
    ageYears: formData.get("ageYears"),
    heightM: formData.get("heightM"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    areaDescription: String(formData.get("areaDescription") ?? ""),
    plantingMethod: String(formData.get("plantingMethod") ?? "nursery_sapling"),
    irrigationMethod: String(formData.get("irrigationMethod") ?? "hand_watering"),
    crownHeightM: formData.get("crownHeightM"),
    crownWidthM: formData.get("crownWidthM"),
    trunkCircumferenceCm: formData.get("trunkCircumferenceCm"),
    leafCondition: String(formData.get("leafCondition") ?? "healthy"),
    diseaseOrPests: formBool(formData.get("diseaseOrPests")),
    diseaseOrPestsNote: String(formData.get("diseaseOrPestsNote") ?? ""),
    visibleDamage: formBool(formData.get("visibleDamage")),
    visibleDamageNote: String(formData.get("visibleDamageNote") ?? ""),
    dieback: String(formData.get("dieback") ?? "none"),
    soilCondition: String(formData.get("soilCondition") ?? "healthy_moist"),
    waterStress: formBool(formData.get("waterStress")),
    waterStressNote: String(formData.get("waterStressNote") ?? ""),
    overallHealth: String(formData.get("overallHealth") ?? "good"),
    notes: String(formData.get("notes") ?? ""),
    parkZone: String(formData.get("parkZone") ?? ""),
  };

  const parsed = treeUpdatePayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Please check the form fields.",
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  const recordedAt = parseIsoDate(parsed.data.recordedAt);
  const plantedAt = parseIsoDate(parsed.data.plantedAt);
  if (!recordedAt || !plantedAt) {
    return {
      ok: false as const,
      error: "Please enter valid dates for planting and update date.",
      issues: {},
    };
  }

  const { suggested } = suggestOverallHealth({
    survivalStatus: parsed.data.survivalStatus,
    leafCondition: parsed.data.leafCondition,
    diseaseOrPests: parsed.data.diseaseOrPests,
    visibleDamage: parsed.data.visibleDamage,
    dieback: parsed.data.dieback,
    soilCondition: parsed.data.soilCondition,
    waterStress: parsed.data.waterStress,
  });

  const photoEntries = formData
    .getAll("photos")
    .filter((item): item is File => item instanceof File && item.size > 0);

  return {
    ok: true as const,
    data: {
      ...parsed.data,
      recordedAt,
      plantedAt,
      suggestedHealth: suggested,
    },
    files: photoEntries,
  };
}
