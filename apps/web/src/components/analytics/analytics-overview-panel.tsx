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
      <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            [`${overview.stats.resolutionRate}%`, "Resolution rate"],
            [`${overview.stats.aiAssistRate}%`, "AI assist rate"],
            [`${overview.aiConfidence.average}`, "Average confidence"],
            [String(overview.knowledgeHealth.failedIngestions), "Failed ingestions"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-gray-200/60 bg-white p-5">
              <div className="font-inter-tight text-4xl font-semibold text-gray-800">{value}</div>
              <div className="mt-2 text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Confidence trend</h2>
            <div className="text-sm text-gray-500">Escalate below 0.72</div>
          </div>
          <div className="mt-6 flex items-end gap-4">
            {aiConfidence.trend.map((point) => (
              <div key={point.label} className="flex flex-1 flex-col items-center gap-3">
                <div
                  className="w-full rounded-t-3xl bg-linear-to-t from-blue-600 to-blue-400"
                  style={{ height: `${Math.max(48, point.value * 140)}px` }}
                />
                <div className="text-xs text-gray-500">{point.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Queue pressure</h2>
            <div className="mt-5 grid gap-3">
              <div className="rounded-lg border border-gray-200/60 bg-white px-4 py-3">
                <div className="text-sm text-gray-500">Open tickets</div>
                <div className="font-inter-tight mt-1 text-3xl font-semibold text-gray-800">{overview.stats.openTickets}</div>
              </div>
              <div className="rounded-lg border border-gray-200/60 bg-white px-4 py-3">
                <div className="text-sm text-gray-500">Low-confidence suggestions</div>
                <div className="font-inter-tight mt-1 text-3xl font-semibold text-gray-800">{aiConfidence.lowConfidenceCount}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Coverage summary</h2>
            <div className="mt-5 text-sm leading-7 text-gray-500">
              {overview.knowledgeHealth.publishedArticles} published articles support {overview.stats.kbCoverage}% source coverage.{" "}
              {overview.knowledgeHealth.staleSources} sources are still processing and {overview.knowledgeHealth.failedIngestions} require intervention.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
