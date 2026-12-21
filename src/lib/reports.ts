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

export const REPORT_ISSUE_META: Record<ReportIssue, { label: string }> = {
  needs_water: { label: "Thirsty or dry soil" },
  damaged: { label: "Broken or damaged" },
  pests: { label: "Pests or disease" },
  tag_missing: { label: "Tag damaged or missing" },
  cut_down: { label: "Cut down" },
  other: { label: "Something else" },
};
