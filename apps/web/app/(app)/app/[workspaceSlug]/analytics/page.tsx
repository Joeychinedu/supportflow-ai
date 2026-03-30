import { AnalyticsOverviewPanel } from "@/src/components/analytics/analytics-overview-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getAiConfidence, getDashboardOverview } from "@/src/lib/api/client";

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const [overview, aiConfidence] = await Promise.all([
    getDashboardOverview(workspaceSlug),
    getAiConfidence(workspaceSlug),
  ]);

  return (
    <AppShell
      heading="Operational analytics"
      subheading="Track confidence trends, queue performance, and ingestion reliability across your support operation."
      workspaceSlug={workspaceSlug}
    >
      <AnalyticsOverviewPanel overview={overview} aiConfidence={aiConfidence} />
    </AppShell>
  );
}

