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
            className="rounded-lg border border-transparent p-5 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]"
          >
            <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">{stat.label}</div>
            <div className="font-inter-tight mt-4 text-5xl leading-none text-zinc-900">{stat.value}</div>
            <div className="mt-3 text-sm text-zinc-500">{stat.detail}</div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold">Recent conversations</h2>
            <div className="text-sm text-zinc-500">Live queue</div>
          </div>
          <div className="mt-6 grid gap-4">
            {overview.recentConversations.map((conversation) => (
              <div key={conversation.id} className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-zinc-100">{conversation.subject}</div>
                    <div className="mt-1 text-sm text-zinc-500">{conversation.customerName}</div>
                  </div>
                  <div className="text-right text-sm text-zinc-500">
                    <div className="capitalize">{conversation.status}</div>
                    <div>{new Date(conversation.updatedAt).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Knowledge health</h2>
            <div className="mt-6 rounded-lg bg-zinc-900 p-5 text-white">
              <div className="text-sm text-white/60">Published coverage</div>
              <div className="font-inter-tight mt-2 text-4xl font-semibold">{overview.stats.kbCoverage}%</div>
            </div>
            <div className="mt-4 text-sm leading-7 text-zinc-500">
              {overview.knowledgeHealth.publishedArticles} published articles, {overview.knowledgeHealth.staleSources} stale sources,{" "}
              {overview.knowledgeHealth.failedIngestions} failed ingestions.
            </div>
          </div>

          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">AI confidence</h2>
            <div className="mt-6 flex items-end gap-3">
              {[52, 61, 74, 68, 82, 76, 79].map((height, index) => (
                <div key={index} className="flex-1 rounded-t-3xl bg-zinc-900/85" style={{ height }} />
              ))}
            </div>
            <div className="mt-4 text-sm text-zinc-500">
              Average confidence is {overview.aiConfidence.average}. Escalation threshold is currently set at `0.72`.
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
