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
      <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
        <div className="text-sm uppercase tracking-[0.18em] text-gray-500">Workspace identity</div>
        <h2 className="font-inter-tight mt-2 text-3xl font-semibold text-gray-800">Brand and operational settings</h2>
        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            <span className="text-gray-500">Workspace name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="sf-input"
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-gray-500">Brand color</span>
            <div className="grid grid-cols-[120px_1fr] gap-3">
              <input
                type="color"
                value={brandColor}
                onChange={(event) => setBrandColor(event.target.value)}
                className="h-12 w-full rounded-lg border border-gray-200 bg-white px-2"
              />
              <input
                value={brandColor}
                onChange={(event) => setBrandColor(event.target.value)}
                className="sf-input"
              />
            </div>
          </label>
          <label className="grid gap-2 text-sm">
            <span className="text-gray-500">Logo URL</span>
            <input
              value={logoUrl}
              onChange={(event) => setLogoUrl(event.target.value)}
              className="sf-input"
              placeholder="https://example.com/logo.png"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Plan details</h2>
          <div className="mt-5 rounded-xl border border-gray-200/60 bg-white p-5">
            <div className="text-sm text-gray-500">Current plan</div>
            <div className="font-inter-tight mt-2 text-3xl font-semibold capitalize text-gray-800">{workspace.plan}</div>
          </div>
          <p className="mt-4 text-sm leading-7 text-gray-500">
            Billing remains placeholder-only, but this page now holds the real operational settings for the workspace.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Admin shortcuts</h2>
          <div className="mt-5 grid gap-3">
            <Link href={`/app/${workspace.slug}/settings/team`} className="rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition">
              Manage team members
            </Link>
            <Link href={`/app/${workspace.slug}/settings/api-keys`} className="rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition">
              Review API provider settings
            </Link>
          </div>
        </div>

        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-linear-to-t from-blue-600 to-blue-500 text-white shadow-sm hover:shadow-md">
            {isPending ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </form>
  );
}
