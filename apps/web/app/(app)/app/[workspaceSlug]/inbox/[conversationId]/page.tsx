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
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="text-sm uppercase tracking-[0.18em] text-gray-500">
            {conversation.customer.name} • {conversation.customer.company}
          </div>
          <h2 className="font-inter-tight mt-3 text-3xl font-semibold text-gray-800">{conversation.subject}</h2>
          <div className="mt-6 grid gap-4">
            {conversation.messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.senderType === "ai"
                    ? "rounded-xl bg-blue-50 p-5"
                    : "rounded-xl border border-gray-200/60 bg-gray-50/80 p-5"
                }
              >
                <div className="flex items-center justify-between">
                  <div className={message.senderType === "ai" ? "text-sm text-blue-600/70" : "text-sm text-gray-500"}>
                    {message.senderType === "ai" ? "AI Suggested Answer" : "Customer"}
                  </div>
                  {typeof message.confidenceScore === "number" ? (
                    <div className="text-sm text-blue-600/80">Confidence {message.confidenceScore}</div>
                  ) : null}
                </div>
                <p className={message.senderType === "ai" ? "mt-3 text-sm leading-7 text-gray-700" : "mt-3 text-sm leading-7 text-gray-600"}>
                  {message.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
            <div className="flex items-center justify-between">
              <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Sources</h2>
              <div className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">Grounded</div>
            </div>
            <div className="mt-5 grid gap-3">
              {(aiMessage?.citations ?? []).map((source) => (
                <div key={source} className="rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm text-gray-700">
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
