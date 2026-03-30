import { ApiKeysPanel } from "@/src/components/settings/api-keys-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getApiKeys } from "@/src/lib/api/client";

export default async function SettingsApiKeysPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const apiKeys = await getApiKeys(workspaceSlug);

  return (
    <AppShell
      heading="API keys"
      subheading="Manage provider credentials metadata for workspace-level AI configuration."
      workspaceSlug={workspaceSlug}
    >
      <ApiKeysPanel workspaceSlug={workspaceSlug} apiKeys={apiKeys.items} />
    </AppShell>
  );
}
