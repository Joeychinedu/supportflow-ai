import { AppShell } from "@/src/components/ui/app-shell";
import { ConversationActionPanel } from "@/src/components/inbox/conversation-action-panel";
import { getConversation } from "@/src/lib/api/client";

export default async function ConversationDetailPage({
  params,
}: {
  params: Promise<{ workspaceSlug: string; conversationId: string }>;
}) {
  const { workspaceSlug, conversationId } = await params;
  const conversation = await getConversation(workspaceSlug, conversationId);
  const aiMessage = conversation.messages.find((message) => message.senderType === "ai");

  return (
    <AppShell
      heading="Conversation detail"
      subheading="Customer timeline, agent notes, and AI support recommendations in one working surface."
      workspaceSlug={workspaceSlug}
    >
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
          <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">
            {conversation.customer.name} • {conversation.customer.company}
          </div>
          <h2 className="font-inter-tight mt-3 text-3xl font-semibold">{conversation.subject}</h2>
          <div className="mt-6 grid gap-4">
            {conversation.messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.senderType === "ai"
                    ? "rounded-lg border border-zinc-700/70 bg-zinc-900 p-5 text-white"
                    : "rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-5"
                }
              >
                <div className="flex items-center justify-between">
                  <div className={message.senderType === "ai" ? "text-sm text-white/60" : "text-sm text-zinc-500"}>
                    {message.senderType === "ai" ? "AI Suggested Answer" : "Customer"}
                  </div>
                  {typeof message.confidenceScore === "number" ? (
                    <div className="text-sm text-white/70">Confidence {message.confidenceScore}</div>
                  ) : null}
                </div>
                <p className={message.senderType === "ai" ? "mt-3 text-sm leading-7 text-white/88" : "mt-3 text-sm leading-7 text-zinc-300"}>
                  {message.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
            <div className="flex items-center justify-between">
              <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Sources</h2>
              <div className="text-sm text-emerald-600">Grounded</div>
            </div>
            <div className="mt-5 grid gap-3">
              {(aiMessage?.citations ?? []).map((source) => (
                <div key={source} className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                  {source}
                </div>
              ))}
            </div>
          </div>
          <ConversationActionPanel
            workspaceSlug={workspaceSlug}
            conversationId={conversationId}
            initialStatus={conversation.status}
            notes={conversation.notes}
            suggestions={conversation.aiSuggestions}
            escalations={conversation.escalations}
          />
        </div>
      </div>
    </AppShell>
  );
}
