import { AppShell } from "@/src/components/ui/app-shell";
import { NewArticleForm } from "@/src/components/knowledge/new-article-form";

export default async function NewArticlePage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;

  return (
    <AppShell
      heading="Create article"
      subheading="Add grounded support content that improves agent suggestions and AI retrieval quality."
      workspaceSlug={workspaceSlug}
    >
      <NewArticleForm workspaceSlug={workspaceSlug} />
    </AppShell>
  );
}
