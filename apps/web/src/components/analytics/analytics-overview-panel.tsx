import type { AiConfidenceResponse, DashboardOverviewResponse } from "@/src/lib/api/types";

export function AnalyticsOverviewPanel({
  overview,
  aiConfidence,
}: {
  overview: DashboardOverviewResponse;
  aiConfidence: AiConfidenceResponse;
}) {
  return (
    <div className="grid gap-6">
      <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            [`${overview.stats.resolutionRate}%`, "Resolution rate"],
            [`${overview.stats.aiAssistRate}%`, "AI assist rate"],
            [`${overview.aiConfidence.average}`, "Average confidence"],
            [String(overview.knowledgeHealth.failedIngestions), "Failed ingestions"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-lg border border-zinc-200 bg-white p-5">
              <div className="font-inter-tight text-4xl font-semibold text-zinc-900">{value}</div>
              <div className="mt-2 text-sm text-zinc-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold">Confidence trend</h2>
            <div className="text-sm text-zinc-500">Escalate below 0.72</div>
          </div>
          <div className="mt-6 flex items-end gap-4">
            {aiConfidence.trend.map((point) => (
              <div key={point.label} className="flex flex-1 flex-col items-center gap-3">
                <div
                  className="w-full rounded-t-3xl bg-white/90"
                  style={{ height: `${Math.max(48, point.value * 140)}px` }}
                />
                <div className="text-xs text-zinc-500">{point.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Queue pressure</h2>
            <div className="mt-5 grid gap-3">
              <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
                <div className="text-sm text-zinc-500">Open tickets</div>
                <div className="font-inter-tight mt-1 text-3xl font-semibold text-zinc-900">{overview.stats.openTickets}</div>
              </div>
              <div className="rounded-md border border-zinc-200 bg-white px-4 py-3">
                <div className="text-sm text-zinc-500">Low-confidence suggestions</div>
                <div className="font-inter-tight mt-1 text-3xl font-semibold text-zinc-900">{aiConfidence.lowConfidenceCount}</div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Coverage summary</h2>
            <div className="mt-5 text-sm leading-7 text-zinc-500">
              {overview.knowledgeHealth.publishedArticles} published articles support {overview.stats.kbCoverage}% source coverage.{" "}
              {overview.knowledgeHealth.staleSources} sources are still processing and {overview.knowledgeHealth.failedIngestions} require intervention.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
