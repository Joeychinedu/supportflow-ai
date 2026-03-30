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
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Source management</h2>
            <Link href={`/app/${workspaceSlug}/knowledge/sources`} className="btn bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50">
              Manage Sources
            </Link>
          </div>
          <div className="mt-6 grid gap-4">
            {sources.items.map((source) => (
              <div key={source.name} className="rounded-xl border border-gray-200/60 bg-gray-50/80 p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-gray-800">{source.name}</div>
                    <div className="mt-1 text-sm text-gray-500">{source.type}</div>
                  </div>
                  <div className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">{source.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Coverage snapshot</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {[
                [String(sources.items.filter((item) => item.status === "ready").length), "Ready sources"],
                [String(sources.items.filter((item) => item.status === "processing").length), "In progress"],
                [String(sources.items.filter((item) => item.status === "failed").length), "Failed ingest"],
              ].map(([value, label]) => (
                <div key={label} className="rounded-xl border border-gray-200/60 bg-white p-5">
                  <div className="font-inter-tight text-4xl font-semibold text-gray-800">{value}</div>
                  <div className="mt-2 text-sm text-gray-500">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Operational next step</h2>
            <p className="mt-4 text-sm leading-7 text-gray-500">
              Open the source operations view to register new uploads, monitor ingestion states, and retry failed source processing.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
