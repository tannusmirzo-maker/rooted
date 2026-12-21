/** Problems that anyone can report by scanning a tree's QR tag. */
export const REPORT_ISSUES = [
  "needs_water",
  "damaged",
  "pests",
  "tag_missing",
  "cut_down",
  "other",
] as const;
export type ReportIssue = (typeof REPORT_ISSUES)[number];

export const REPORT_ISSUE_META: Record<ReportIssue, { label: string; emoji: string }> = {
  needs_water: { label: "Looks thirsty / dry soil", emoji: "💧" },
  damaged: { label: "Broken or damaged", emoji: "🪓" },
  pests: { label: "Pests or disease", emoji: "🐛" },
  tag_missing: { label: "QR tag damaged or missing", emoji: "🏷️" },
  cut_down: { label: "Tree was cut down", emoji: "⚠️" },
  other: { label: "Something else", emoji: "✏️" },
};
