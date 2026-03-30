import { AppShell } from "@/src/components/ui/app-shell";
import { getDashboardOverview } from "@/src/lib/api/client";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const overview = await getDashboardOverview(workspaceSlug);

  const dashboardStats = [
    { label: "Open Tickets", value: String(overview.stats.openTickets), detail: "Active operational queue" },
    { label: "Resolution Rate", value: `${overview.stats.resolutionRate}%`, detail: "Resolved conversations ratio" },
    { label: "AI Assist Rate", value: `${overview.stats.aiAssistRate}%`, detail: "Conversations with AI assistance" },
    { label: "KB Coverage", value: `${overview.stats.kbCoverage}%`, detail: "Ready source coverage" },
  ];

  return (
    <AppShell
      heading="Support command center"
      subheading="Monitor queue health, knowledge coverage, and confidence trends from a single operational dashboard."
      workspaceSlug={workspaceSlug}
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-5 shadow-lg shadow-black/[0.03]"
          >
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <div className="text-xs uppercase tracking-[0.18em] text-gray-500">{stat.label}</div>
            </div>
            <div className="font-inter-tight mt-4 text-5xl leading-none text-gray-800">{stat.value}</div>
            <div className="mt-3 text-sm text-gray-500">{stat.detail}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Recent conversations</h2>
            <div className="text-sm text-gray-500">Live queue</div>
          </div>
          <div className="mt-6 grid gap-4">
            {overview.recentConversations.map((conversation) => (
              <div key={conversation.id} className="rounded-xl border border-gray-200/60 bg-gray-50/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-gray-800">{conversation.subject}</div>
                    <div className="mt-1 text-sm text-gray-500">{conversation.customerName}</div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div className="capitalize">{conversation.status}</div>
                    <div>{new Date(conversation.updatedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Knowledge health</h2>
            <div className="mt-6 rounded-xl bg-blue-50 p-5">
              <div className="text-sm text-blue-600/70">Published coverage</div>
              <div className="font-inter-tight mt-2 text-4xl font-semibold text-blue-600">{overview.stats.kbCoverage}%</div>
            </div>
            <div className="mt-4 text-sm leading-7 text-gray-500">
              {overview.knowledgeHealth.publishedArticles} published articles, {overview.knowledgeHealth.staleSources} stale sources,{" "}
              {overview.knowledgeHealth.failedIngestions} failed ingestions.
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">AI confidence</h2>
            <div className="mt-6 flex items-end gap-3">
              {[52, 61, 74, 68, 82, 76, 79].map((height, index) => (
                <div key={index} className="flex-1 rounded-t-3xl bg-linear-to-t from-blue-600 to-blue-400" style={{ height }} />
              ))}
            </div>
            <div className="mt-4 text-sm text-gray-500">
              Average confidence is {overview.aiConfidence.average}. Escalation threshold is currently set at `0.72`.
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
