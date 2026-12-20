import { getAdminAnalysis } from "@/lib/analytics";
import { AnalysisDashboard } from "@/components/AnalysisDashboard";

export const dynamic = "force-dynamic";

export default async function AdminAnalysisPage() {
  const analysis = await getAdminAnalysis();

  return (
    <AnalysisDashboard
      data={{
        ...analysis,
        atRiskTrees: analysis.atRiskTrees.map((t) => ({
          ...t,
          lastUpdated: t.lastUpdated.toISOString(),
        })),
      }}
    />
  );
}
