import { TeamManagementPanel } from "@/src/components/settings/team-management-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getWorkspaceMembers } from "@/src/lib/api/client";

export default async function SettingsTeamPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const members = await getWorkspaceMembers(workspaceSlug);

  return (
    <AppShell
      heading="Team settings"
      subheading="Adjust workspace roles, review member status, and prepare the workspace for invitation flows."
      workspaceSlug={workspaceSlug}
    >
      <TeamManagementPanel workspaceSlug={workspaceSlug} members={members.members} />
    </AppShell>
  );
}
