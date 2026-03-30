"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { updateWorkspace } from "@/src/lib/api/client";
import type { WorkspaceResponse } from "@/src/lib/api/types";

export function WorkspaceSettingsForm({
  workspace,
}: {
  workspace: WorkspaceResponse;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(workspace.name);
  const [brandColor, setBrandColor] = useState(workspace.brandColor ?? "#D96B2B");
  const [logoUrl, setLogoUrl] = useState(workspace.logoUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Workspace name must be at least 2 characters.");
      return;
    }

    startTransition(async () => {
      await updateWorkspace(workspace.slug, {
        name: name.trim(),
        brandColor: brandColor.trim(),
        logoUrl: logoUrl.trim() || undefined,
      });

      setSuccess("Workspace settings updated.");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
      <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
        <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">Workspace identity</div>
        <h2 className="font-inter-tight mt-2 text-3xl font-semibold">Brand and operational settings</h2>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Workspace name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 focus:border-zinc-400"
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Brand color</span>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <input
                type="color"
                value={brandColor}
                onChange={(event) => setBrandColor(event.target.value)}
                className="h-12 w-full rounded-md border border-zinc-700 bg-zinc-900/40 px-2"
              />
              <input
                value={brandColor}
                onChange={(event) => setBrandColor(event.target.value)}
                className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 focus:border-zinc-400"
              />
            </div>
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-zinc-500">Logo URL</span>
            <input
              value={logoUrl}
              onChange={(event) => setLogoUrl(event.target.value)}
              className="sf-input border-zinc-700 bg-zinc-900/40 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-400"
              placeholder="https://example.com/logo.png"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Plan details</h2>
          <div className="mt-5 rounded-lg border border-zinc-200 bg-white p-5">
            <div className="text-sm text-zinc-500">Current plan</div>
            <div className="font-inter-tight mt-2 text-3xl font-semibold capitalize text-zinc-900">{workspace.plan}</div>
          </div>
          <p className="mt-4 text-sm leading-7 text-zinc-500">
            Billing remains placeholder-only, but this page now holds the real operational settings for the workspace.
          </p>
        </div>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Admin shortcuts</h2>
          <div className="mt-5 grid gap-3">
            <Link href={`/app/${workspace.slug}/settings/team`} className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
              Manage team members
            </Link>
            <Link href={`/app/${workspace.slug}/settings/api-keys`} className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
              Review API provider settings
            </Link>
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-white text-zinc-900 shadow-sm hover:bg-zinc-100">
            {isPending ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </form>
  );
}
