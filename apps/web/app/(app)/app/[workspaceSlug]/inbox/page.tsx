import Link from "next/link";
import { AppShell } from "@/src/components/ui/app-shell";
import { getConversations } from "@/src/lib/api/client";

export default async function InboxPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const conversations = await getConversations(workspaceSlug);

  return (
    <AppShell
      heading="Agent inbox"
      subheading="Review active customer issues, assign ownership, and escalate low-confidence replies before they reach the customer."
      workspaceSlug={workspaceSlug}
    >
      <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">Queue summary</div>
          <div className="mt-4 grid gap-4">
            {[
              ["Open", conversations.items.filter((item) => item.status === "open").length],
              ["Pending", conversations.items.filter((item) => item.status === "pending").length],
              ["Escalated", conversations.items.filter((item) => item.status === "escalated").length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-zinc-200 bg-white p-4">
                <div className="text-sm text-zinc-500">{label}</div>
                <div className="font-inter-tight mt-2 text-3xl font-semibold text-zinc-900">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg bg-zinc-900 p-5 text-zinc-200">
            <div className="text-sm text-zinc-500">Operator note</div>
            <p className="mt-3 text-sm leading-7 text-zinc-300">
              Review low-confidence or high-priority threads first. The inbox is designed to separate queue pressure from AI-generated confidence signals.
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">Conversation queue</div>
              <h2 className="font-inter-tight mt-2 text-2xl font-semibold">Active threads</h2>
            </div>
            <div className="text-sm text-zinc-500">{conversations.items.length} conversations</div>
          </div>
          <div className="mt-6 grid gap-4">
            {conversations.items.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/app/${workspaceSlug}/inbox/${conversation.id}`}
                className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-5 transition hover:bg-zinc-900/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-zinc-100">{conversation.subject}</div>
                    <div className="mt-1 text-sm text-zinc-500">
                      {conversation.customerName} • {conversation.priority} priority • {conversation.assignedTo ?? "Unassigned"}
                    </div>
                  </div>
                  <div className="text-right text-sm text-zinc-500">
                    <div className="capitalize">{conversation.status}</div>
                    <div>{new Date(conversation.updatedAt).toLocaleString()}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
