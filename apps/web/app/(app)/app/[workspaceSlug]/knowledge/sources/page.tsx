import { SourceManagementPanel } from "@/src/components/knowledge/source-management-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getKnowledgeSources } from "@/src/lib/api/client";

export default async function KnowledgeSourcesPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const sources = await getKnowledgeSources(workspaceSlug);

  return (
    <AppShell
      heading="Source operations"
      subheading="Register inbound knowledge sources, inspect ingestion state, and keep your retrieval pipeline operational."
      workspaceSlug={workspaceSlug}
    >
      <SourceManagementPanel workspaceSlug={workspaceSlug} sources={sources.items} />
    </AppShell>
  );
}
