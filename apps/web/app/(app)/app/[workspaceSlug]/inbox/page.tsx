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
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="text-xs uppercase tracking-[0.18em] text-gray-500">Queue summary</div>
          <div className="mt-4 grid gap-4">
            {[
              ["Open", conversations.items.filter((item) => item.status === "open").length],
              ["Pending", conversations.items.filter((item) => item.status === "pending").length],
              ["Escalated", conversations.items.filter((item) => item.status === "escalated").length],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-gray-200/60 bg-white p-4">
                <div className="text-sm text-gray-500">{label}</div>
                <div className="font-inter-tight mt-2 text-3xl font-semibold text-gray-800">{value}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-xl bg-blue-50 p-5">
            <div className="text-sm text-blue-600/70">Operator note</div>
            <p className="mt-3 text-sm leading-7 text-gray-600">
              Review low-confidence or high-priority threads first. The inbox is designed to separate queue pressure from AI-generated confidence signals.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-gray-500">Conversation queue</div>
              <h2 className="font-inter-tight mt-2 text-2xl font-semibold text-gray-800">Active threads</h2>
            </div>
            <div className="text-sm text-gray-500">{conversations.items.length} conversations</div>
          </div>
          <div className="mt-6 grid gap-4">
            {conversations.items.map((conversation) => (
              <Link
                key={conversation.id}
                href={`/app/${workspaceSlug}/inbox/${conversation.id}`}
                className="rounded-xl border border-gray-200/60 bg-gray-50/80 p-5 transition hover:bg-gray-100/80"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-inter-tight text-lg text-gray-800">{conversation.subject}</div>
                    <div className="mt-1 text-sm text-gray-500">
                      {conversation.customerName} • {conversation.priority} priority • {conversation.assignedTo ?? "Unassigned"}
                    </div>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <div className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium capitalize text-blue-600">{conversation.status}</div>
                    <div className="mt-1">{new Date(conversation.updatedAt).toLocaleString()}</div>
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
