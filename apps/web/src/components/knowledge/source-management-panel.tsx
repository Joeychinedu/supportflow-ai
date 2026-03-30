"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { createSource, ingestSource, updateSource, uploadSourceFile } from "@/src/lib/api/client";
import type { KnowledgeSourcesResponse } from "@/src/lib/api/types";

type SourceItem = KnowledgeSourcesResponse["items"][number];
type SourceType = "upload" | "article" | "faq_import" | "url_import" | "internal_note";

function formatBytes(value: number) {
  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function defaultMimeType(type: SourceType) {
  if (type === "upload") {
    return "text/plain";
  }

  if (type === "url_import") {
    return "text/html";
  }

  return "text/markdown";
}

function suggestedFileName(type: SourceType, name: string) {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "source";

  switch (type) {
    case "url_import":
      return `${base}.html`;
    case "article":
    case "internal_note":
      return `${base}.md`;
    default:
      return `${base}.txt`;
  }
}

export function SourceManagementPanel({
  workspaceSlug,
  sources,
}: {
  workspaceSlug: string;
  sources: KnowledgeSourcesResponse["items"];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [type, setType] = useState<SourceType>("upload");
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sourceDrafts, setSourceDrafts] = useState<Record<string, { fileName: string; content: string }>>({});

  function setSourceDraft(sourceId: string, key: "fileName" | "content", value: string) {
    setSourceDrafts((current) => ({
      ...current,
      [sourceId]: {
        fileName: current[sourceId]?.fileName ?? "",
        content: current[sourceId]?.content ?? "",
        [key]: value,
      },
    }));
  }

  function handleCreateSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    const trimmedContent = content.trim();

    if (trimmedName.length < 3) {
      setError("Source name must be at least 3 characters.");
      return;
    }

    startTransition(async () => {
      if (file) {
        await uploadSourceFile(workspaceSlug, {
          name: trimmedName,
          type: type === "article" ? "upload" : type,
          file,
        });
        setName("");
        setFileName("");
        setFile(null);
        setContent("");
        setSuccess(
          file.type.startsWith("text/") || file.type === "application/json"
            ? "File uploaded and indexed successfully."
            : "File uploaded. Parser support for this file type is still pending, so ingestion was marked for follow-up.",
        );
        router.refresh();
        return;
      }

      const resolvedFileName = fileName.trim() || (trimmedContent ? suggestedFileName(type, trimmedName) : undefined);
      const payload = {
        name: trimmedName,
        type,
        status: trimmedContent ? "processing" : "draft",
        fileName: resolvedFileName,
        mimeType: resolvedFileName ? defaultMimeType(type) : undefined,
        fileSize: trimmedContent ? trimmedContent.length : undefined,
        content: trimmedContent || undefined,
      } as const;

      const created = await createSource(workspaceSlug, payload);

      if (trimmedContent) {
        await ingestSource(workspaceSlug, created.id, {
          fileName: resolvedFileName,
          mimeType: defaultMimeType(type),
          fileSize: trimmedContent.length,
          content: trimmedContent,
        });
      }

      setName("");
      setFileName("");
      setFile(null);
      setContent("");
      setSuccess(
        trimmedContent
          ? "Source registered and indexed successfully."
          : "Source registered. Add content later to run ingestion.",
      );
      router.refresh();
    });
  }

  function handleIngestExisting(source: SourceItem) {
    setError(null);
    setSuccess(null);

    const draft = sourceDrafts[source.id];
    const nextContent = draft?.content?.trim() ?? "";
    const nextFileName = draft?.fileName?.trim() || source.documents[0]?.fileName || suggestedFileName(source.type as SourceType, source.name);
    const hasIndexedContent = source.documents.some((document) => document.hasExtractedText);

    if (!nextContent && !hasIndexedContent) {
      setError("Add source content before rerunning ingestion for this source.");
      return;
    }

    startTransition(async () => {
      await ingestSource(workspaceSlug, source.id, {
        fileName: nextFileName,
        mimeType: source.documents[0]?.mimeType || defaultMimeType(source.type as SourceType),
        fileSize: nextContent ? nextContent.length : source.documents[0]?.fileSize,
        content: nextContent || undefined,
      });

      setSourceDrafts((current) => ({
        ...current,
        [source.id]: {
          fileName: "",
          content: "",
        },
      }));
      setSuccess(`Ingestion completed for ${source.name}.`);
      router.refresh();
    });
  }

  function handleMarkFailed(sourceId: string) {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      await updateSource(workspaceSlug, sourceId, {
        status: "failed",
        ingestionError: "Manually flagged for parser review by operations.",
      });
      setSuccess("Source marked as failed for follow-up.");
      router.refresh();
    });
  }

  const readyCount = sources.filter((source) => source.status === "ready").length;
  const processingCount = sources.filter((source) => source.status === "processing").length;
  const failedCount = sources.filter((source) => source.status === "failed").length;

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="grid gap-6">
        <form onSubmit={handleCreateSource} className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Ingestion intake</div>
              <h2 className="font-inter-tight mt-2 text-3xl font-semibold">Register a source and run indexing</h2>
            </div>
            <Link href={`/app/${workspaceSlug}/knowledge/articles/new`} className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900">
              New Article
            </Link>
          </div>

          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm">
              <span className="text-zinc-500">Source name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
                placeholder="March help center export"
              />
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-2 text-sm">
                <span className="text-zinc-500">Source type</span>
                <select
                  value={type}
                  onChange={(event) => setType(event.target.value as SourceType)}
                  className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 focus:border-zinc-400"
                >
                  <option value="upload">Document upload</option>
                  <option value="article">Article</option>
                  <option value="faq_import">FAQ import</option>
                  <option value="url_import">URL import</option>
                  <option value="internal_note">Internal note</option>
                </select>
              </label>

            <label className="grid gap-2 text-sm">
              <span className="text-zinc-500">File label</span>
              <input
                value={fileName}
                onChange={(event) => setFileName(event.target.value)}
                  className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
                  placeholder={suggestedFileName(type, name || "source")}
              />
            </label>
            </div>

            <label className="grid gap-2 text-sm">
              <span className="text-zinc-500">Upload file</span>
              <input
                type="file"
                onChange={(event) => {
                  const nextFile = event.target.files?.[0] ?? null;
                  setFile(nextFile);
                  if (nextFile) {
                    setFileName(nextFile.name);
                  }
                }}
                className="sf-input file:mr-3 file:rounded-md file:border-0 file:bg-zinc-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white"
              />
            </label>

            <label className="grid gap-2 text-sm">
              <span className="text-zinc-500">Source content</span>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="sf-textarea min-h-40 border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
                placeholder="Paste document text, FAQ content, or imported notes here. If a file is selected, the uploaded file takes precedence."
              />
            </label>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">Ready</div>
              <div className="mt-3 text-3xl">{readyCount}</div>
            </div>
            <div className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">Processing</div>
              <div className="mt-3 text-3xl">{processingCount}</div>
            </div>
            <div className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-4">
              <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">Needs review</div>
              <div className="mt-3 text-3xl">{failedCount}</div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-zinc-700/70 bg-zinc-900/30 p-4 text-sm leading-7 text-zinc-500">
            This v1 pipeline stores the source record, materializes a document artifact, creates a job run, and generates retrieval chunks from provided text. Binary parsing and external crawlers can be layered onto the same lifecycle later.
          </div>

          {error ? <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
          {success ? (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-3">
            <button disabled={isPending} className="btn bg-white text-zinc-900 shadow-sm hover:bg-zinc-100">
              {isPending ? "Running..." : "Register Source"}
            </button>
          </div>
        </form>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Pipeline stages</h2>
          <div className="mt-5 grid gap-3">
            {[
              "1. Register the source and create a document artifact if content is supplied.",
              "2. Start an ingestion job run and normalize the source text.",
              "3. Replace existing chunks for that document and mark the source ready for retrieval.",
            ].map((line) => (
              <div key={line} className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Source operations board</h2>
            <p className="mt-1 text-sm text-zinc-500">Documents, chunks, and recent ingestion runs for each source.</p>
          </div>
          <div className="text-sm text-zinc-500">{sources.length} sources</div>
        </div>

        <div className="mt-6 grid gap-4">
          {sources.map((source) => {
            const draft = sourceDrafts[source.id] ?? { fileName: "", content: "" };
            const latestRun = source.runs[0];

            return (
              <div key={source.id} className="rounded-lg border border-zinc-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg font-semibold text-zinc-900">{source.name}</div>
                    <div className="mt-1 text-sm text-zinc-500">
                      {source.type} • updated {source.updatedAt ? new Date(source.updatedAt).toLocaleString() : "recently"}
                    </div>
                  </div>
                  <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm capitalize text-zinc-600">{source.status}</div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2">
                    {source.documentCount} document{source.documentCount === 1 ? "" : "s"}
                  </div>
                  <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2">
                    {source.chunkCount} retrieval chunk{source.chunkCount === 1 ? "" : "s"}
                  </div>
                  {latestRun ? (
                    <div className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-2 capitalize">
                      Latest run: {latestRun.status}
                    </div>
                  ) : null}
                </div>

                {source.ingestionError ? (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    {source.ingestionError}
                  </div>
                ) : null}

                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">Documents</div>
                    <div className="mt-3 grid gap-3">
                      {source.documents.length > 0 ? (
                        source.documents.map((document) => (
                          <div key={document.id} className="rounded-md border border-zinc-200 bg-white p-3 text-sm">
                            <div className="font-medium text-zinc-900">{document.fileName}</div>
                            <div className="mt-1 text-zinc-500">
                              {document.status} • {formatBytes(document.fileSize)} • {document.mimeType}
                            </div>
                            <div className="mt-1 text-zinc-500">
                              {document.hasExtractedText ? "Text extracted" : "Awaiting extracted text"}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-md border border-dashed border-zinc-300 bg-white/60 px-4 py-5 text-sm text-zinc-500">
                          No document artifact yet. Add content and run ingestion to create one.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4">
                    <div className="text-xs uppercase tracking-[0.16em] text-zinc-500">Recent runs</div>
                    <div className="mt-3 grid gap-3">
                      {source.runs.length > 0 ? (
                        source.runs.map((run) => (
                          <div key={run.id} className="rounded-md border border-zinc-200 bg-white p-3 text-sm">
                            <div className="capitalize font-medium text-zinc-900">{run.status}</div>
                            <div className="mt-1 text-zinc-500">
                              Started {new Date(run.startedAt).toLocaleString()}
                            </div>
                            <div className="mt-1 text-zinc-500">
                              {run.completedAt ? `Completed ${new Date(run.completedAt).toLocaleString()}` : "Still running"}
                            </div>
                            {run.errorMessage ? <div className="mt-2 text-amber-700">{run.errorMessage}</div> : null}
                          </div>
                        ))
                      ) : (
                        <div className="rounded-md border border-dashed border-zinc-300 bg-white/60 px-4 py-5 text-sm text-zinc-500">
                          No ingestion runs recorded for this source yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-3">
                  <input
                    value={draft.fileName}
                    onChange={(event) => setSourceDraft(source.id, "fileName", event.target.value)}
                    className="sf-input"
                    placeholder={source.documents[0]?.fileName ?? suggestedFileName(source.type as SourceType, source.name)}
                  />
                  <textarea
                    value={draft.content}
                    onChange={(event) => setSourceDraft(source.id, "content", event.target.value)}
                    className="sf-textarea min-h-28"
                    placeholder="Paste replacement content here to rerun ingestion for this source."
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleIngestExisting(source)}
                    className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800"
                  >
                    {isPending ? "Processing..." : "Run ingestion"}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleMarkFailed(source.id)}
                    className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
                  >
                    Flag failed
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
