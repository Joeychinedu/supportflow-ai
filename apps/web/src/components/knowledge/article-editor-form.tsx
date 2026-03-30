"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { updateArticle } from "@/src/lib/api/client";
import type { ArticleDetailResponse } from "@/src/lib/api/types";

export function ArticleEditorForm({
  workspaceSlug,
  article,
}: {
  workspaceSlug: string;
  article: ArticleDetailResponse;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(article.title);
  const [summary, setSummary] = useState(article.summary ?? "");
  const [content, setContent] = useState(article.content);
  const [status, setStatus] = useState<ArticleDetailResponse["status"]>(article.status);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters.");
      return;
    }

    if (content.trim().length < 20) {
      setError("Content must be at least 20 characters.");
      return;
    }

    startTransition(async () => {
      await updateArticle(workspaceSlug, article.id, {
        title: title.trim(),
        summary: summary.trim() || undefined,
        content: content.trim(),
        status,
      });

      setSuccess("Article updated.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Article editor</div>
            <h2 className="font-inter-tight mt-2 text-3xl font-semibold">{article.title}</h2>
            <div className="mt-3 text-sm text-zinc-500">Slug: {article.slug}</div>
          </div>
          <div className="rounded-md border border-zinc-700/70 bg-zinc-900/30 px-4 py-3 text-sm text-zinc-500">
            Last updated {new Date(article.updatedAt).toLocaleString()}
          </div>
        </div>

        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Summary</span>
            <textarea
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              className="sf-textarea min-h-24 border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Content</span>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="sf-textarea min-h-80 border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Publishing</h2>
          <div className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm">
              <span className="text-zinc-500">Status</span>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ArticleDetailResponse["status"])}
                className="sf-input"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>

            <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm leading-7 text-zinc-500">
              {status === "published"
                ? "This article is available to agents and AI retrieval immediately after save."
                : status === "draft"
                  ? "Draft content stays editable and out of live retrieval until published."
                  : "Archived content remains stored but should not be used for current support guidance."}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Metadata</h2>
          <div className="mt-5 grid gap-3 text-sm">
            <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
              <div className="text-zinc-500">Category</div>
              <div className="mt-1">{article.category?.name ?? "Uncategorized"}</div>
            </div>
            <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
              <div className="text-zinc-500">Source</div>
              <div className="mt-1">{article.source?.name ?? "Manual entry"}</div>
            </div>
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
            {isPending ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            disabled={isPending}
            className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
            onClick={() => router.push(`/app/${workspaceSlug}/knowledge`)}
          >
            Back to Knowledge Base
          </button>
        </div>
      </div>
    </form>
  );
}
