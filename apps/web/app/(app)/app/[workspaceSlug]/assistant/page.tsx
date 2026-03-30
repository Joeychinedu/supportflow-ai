import { AssistantReplyPanel } from "@/src/components/assistant/assistant-reply-panel";
import { AppShell } from "@/src/components/ui/app-shell";
import { getAiAssist } from "@/src/lib/api/client";

export default async function AssistantPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const assist = await getAiAssist(workspaceSlug);

  return (
    <AppShell
      heading="AI assistant workspace"
      subheading="Ask grounded support questions, inspect cited knowledge, and generate tone-matched replies for your agents."
      workspaceSlug={workspaceSlug}
    >
      <AssistantReplyPanel workspaceSlug={workspaceSlug} assist={assist} />
    </AppShell>
  );
}
