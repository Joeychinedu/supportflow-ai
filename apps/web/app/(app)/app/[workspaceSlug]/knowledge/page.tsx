import Link from "next/link";
import { AppShell } from "@/src/components/ui/app-shell";
import { getKnowledgeSources } from "@/src/lib/api/client";

export default async function KnowledgePage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const sources = await getKnowledgeSources(workspaceSlug);

  return (
    <AppShell
      heading="Knowledge base"
      subheading="Manage source quality, monitor ingestion status, and keep high-volume support answers grounded in current docs."
      workspaceSlug={workspaceSlug}
    >
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold">Source management</h2>
            <Link href={`/app/${workspaceSlug}/knowledge/sources`} className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900">
              Manage Sources
            </Link>
          </div>
          <div className="mt-6 grid gap-4">
            {sources.items.map((source) => (
              <div key={source.name} className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-zinc-100">{source.name}</div>
                    <div className="mt-1 text-sm text-zinc-500">{source.type}</div>
                  </div>
                  <div className="text-sm text-zinc-500">{source.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Coverage snapshot</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {[
                [String(sources.items.filter((item) => item.status === "ready").length), "Ready sources"],
                [String(sources.items.filter((item) => item.status === "processing").length), "In progress"],
                [String(sources.items.filter((item) => item.status === "failed").length), "Failed ingest"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-lg border border-zinc-200 bg-white p-5">
                  <div className="font-inter-tight text-4xl font-semibold text-zinc-900">{value}</div>
                  <div className="mt-2 text-sm text-zinc-500">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Operational next step</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-500">
              Open the source operations view to register new uploads, monitor ingestion states, and retry failed source processing.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
