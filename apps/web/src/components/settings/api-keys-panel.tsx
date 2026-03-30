"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { createApiKey, deleteApiKey } from "@/src/lib/api/client";
import type { ApiKeysResponse } from "@/src/lib/api/types";

export function ApiKeysPanel({
  workspaceSlug,
  apiKeys,
}: {
  workspaceSlug: string;
  apiKeys: ApiKeysResponse["items"];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [label, setLabel] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (label.trim().length < 2) {
      setError("Label must be at least 2 characters.");
      return;
    }

    if (key.trim().length < 8) {
      setError("Enter a realistic provider key.");
      return;
    }

    startTransition(async () => {
      await createApiKey(workspaceSlug, {
        label: label.trim(),
        key: key.trim(),
      });
      setLabel("");
      setKey("");
      setSuccess("API key added.");
      router.refresh();
    });
  }

  function handleDelete(apiKeyId: string) {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      await deleteApiKey(workspaceSlug, apiKeyId);
      setSuccess("API key removed.");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <form onSubmit={handleSubmit} className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
        <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Provider configuration</div>
        <h2 className="font-inter-tight mt-2 text-3xl font-semibold">Register an AI provider key</h2>
        <p className="mt-3 text-sm leading-7 text-zinc-500">
          This v1 stores provider metadata only. It is enough to demonstrate workspace-level provider management without pretending to be a hardened secrets vault.
        </p>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Label</span>
            <input
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
              placeholder="Primary OpenAI Key"
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">API key</span>
            <input
              value={key}
              onChange={(event) => setKey(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
              placeholder="sk-proj-..."
              type="password"
            />
          </label>
        </div>
        {error ? <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-white text-zinc-900 shadow-sm hover:bg-zinc-100">
            {isPending ? "Saving..." : "Add API Key"}
          </button>
        </div>
      </form>

      <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
        <div className="flex items-center justify-between">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Saved provider keys</h2>
          <div className="text-sm text-zinc-500">{apiKeys.length} configured</div>
        </div>
        <div className="mt-6 grid gap-4">
          {apiKeys.map((apiKey) => (
            <div key={apiKey.id} className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-inter-tight text-lg font-semibold text-zinc-900">{apiKey.label}</div>
                  <div className="mt-1 text-sm text-zinc-500">
                    •••• {apiKey.lastFour} • added {new Date(apiKey.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(apiKey.id)}
                  className="btn bg-zinc-100 text-zinc-700 shadow-sm hover:text-zinc-900"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
