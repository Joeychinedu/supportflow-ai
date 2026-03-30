"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { createArticle } from "@/src/lib/api/client";

export function NewArticleForm({ workspaceSlug }: { workspaceSlug: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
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
      const article = await createArticle(workspaceSlug, {
        title: title.trim(),
        slug: slug.trim() || undefined,
        summary: summary.trim() || undefined,
        content: content.trim(),
        status,
      });

      setSuccess(`Article "${article.title}" saved.`);
      router.push(`/app/${workspaceSlug}/knowledge`);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]"
    >
      <div className="grid gap-5">
        <div>
          <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">New article</div>
          <h2 className="font-inter-tight mt-2 text-3xl font-semibold text-zinc-900">Create knowledge content</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-500">
            Write an internal or customer-facing article that can support grounded AI answers and agent workflows.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="sf-input"
              placeholder="Refund eligibility"
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Slug</span>
            <input
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              className="sf-input"
              placeholder="refund-eligibility"
            />
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="text-zinc-500">Summary</span>
          <textarea
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
            className="sf-textarea min-h-24"
            placeholder="When customers qualify for refunds and the exceptions that apply."
          />
        </label>

        <label className="grid gap-2 text-sm">
          <span className="text-zinc-500">Content</span>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className="sf-textarea min-h-72"
            placeholder="Refunds are supported within 14 days of billing when no material usage threshold has been exceeded..."
          />
        </label>

        <div className="grid gap-4 md:grid-cols-[220px_1fr]">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Initial status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as "draft" | "published")}
              className="sf-input"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm leading-7 text-zinc-500">
            Published articles become available immediately for support agents and AI retrieval. Drafts stay editable until reviewed.
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
            {isPending ? "Saving..." : "Save Article"}
          </button>
          <button
            type="button"
            disabled={isPending}
            className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
            onClick={() => router.push(`/app/${workspaceSlug}/knowledge`)}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
