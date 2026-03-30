import { ArticleEditorForm } from "@/src/components/knowledge/article-editor-form";
import { AppShell } from "@/src/components/ui/app-shell";
import { getArticle } from "@/src/lib/api/client";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string; articleId: string }>;
}) {
  const { workspaceSlug, articleId } = await params;
  const article = await getArticle(workspaceSlug, articleId);

  return (
    <AppShell
      heading="Article detail"
      subheading="Refine knowledge content, adjust publication state, and keep grounded support guidance current."
      workspaceSlug={workspaceSlug}
    >
      <ArticleEditorForm workspaceSlug={workspaceSlug} article={article} />
    </AppShell>
  );
}
