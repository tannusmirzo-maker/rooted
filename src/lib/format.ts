/**
 * Small formatting and date helpers shared across server and client code.
 */

export function formatDate(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return "n/a";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateInput(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

/**
 * Calculates age in years rounded to 1 decimal place from the planting date
 * to a reference date (defaults to today). Never negative.
 */
export function calculateAgeYears(
  plantedAt: Date | string,
  referenceDate: Date | string = new Date()
): number {
  const start = typeof plantedAt === "string" ? new Date(plantedAt) : plantedAt;
  const end =
    typeof referenceDate === "string" ? new Date(referenceDate) : referenceDate;
  const diffMs = end.getTime() - start.getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return 0;
  const years = diffMs / (1000 * 60 * 60 * 24 * 365.25);
  return Math.round(years * 10) / 10;
}

export function daysSince(
  dateInput: Date | string,
  referenceDate: Date = new Date()
): number {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const diff = referenceDate.getTime() - d.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function formatNumber(value: number | null | undefined, unit = ""): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unit ? `${rounded} ${unit}` : rounded;
}
