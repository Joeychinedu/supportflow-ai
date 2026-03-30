"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";
import { addConversationNote, escalateConversation, suggestReply, updateConversation } from "@/src/lib/api/client";
import type { ConversationDetailResponse } from "@/src/lib/api/types";

export function ConversationActionPanel({
  workspaceSlug,
  conversationId,
  initialStatus,
  notes,
  suggestions,
  escalations,
}: {
  workspaceSlug: string;
  conversationId: string;
  initialStatus: string;
  notes: ConversationDetailResponse["notes"];
  suggestions: ConversationDetailResponse["aiSuggestions"];
  escalations: ConversationDetailResponse["escalations"];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState(initialStatus);
  const [note, setNote] = useState("");
  const [tone, setTone] = useState<"professional" | "friendly" | "empathetic" | "concise">("professional");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleStatusChange(nextStatus: "open" | "pending" | "resolved" | "escalated") {
    setError(null);
    setSuccess(null);
    setStatus(nextStatus);

    startTransition(async () => {
      await updateConversation(workspaceSlug, conversationId, { status: nextStatus });
      setSuccess(`Conversation marked as ${nextStatus}.`);
      router.refresh();
    });
  }

  function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (note.trim().length < 3) {
      setError("Add a more specific internal note before saving.");
      return;
    }

    startTransition(async () => {
      await addConversationNote(workspaceSlug, conversationId, {
        content: note.trim(),
      });
      setNote("");
      setSuccess("Internal note added.");
      router.refresh();
    });
  }

  function handleSuggestReply() {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await suggestReply(workspaceSlug, {
        conversationId,
        tone,
      });
      setSuccess(`AI reply generated in ${result.tone} tone.`);
      router.refresh();
    });
  }

  function handleEscalate() {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await escalateConversation(workspaceSlug, {
        conversationId,
        reason: "Confidence threshold not met for autonomous resolution.",
      });
      setStatus("escalated");
      setSuccess(result.reason);
      router.refresh();
    });
  }

  return (
    <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
      <div className="flex items-center justify-between">
        <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Notes and actions</h2>
        <div className="text-sm text-zinc-500">{notes.length} notes</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {(["open", "pending", "resolved", "escalated"] as const).map((option) => (
          <button
            key={option}
            type="button"
            disabled={isPending}
            onClick={() => handleStatusChange(option)}
            className={
              status === option
                ? "btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800"
                : "btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
            }
          >
            {option[0].toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3">
        {notes.map((savedNote) => (
          <div key={savedNote.id} className="rounded-md border border-zinc-200 bg-white px-4 py-3">
            <div className="text-sm text-zinc-500">{savedNote.author}</div>
            <div className="mt-2 text-sm leading-7">{savedNote.content}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3">
        <div className="text-sm uppercase tracking-[0.18em] text-zinc-500">AI history</div>
        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="rounded-md border border-zinc-200 bg-white px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <div className="capitalize text-zinc-500">{suggestion.tone ?? "professional"} reply</div>
              <div className="text-zinc-500">Confidence {suggestion.confidenceScore}</div>
            </div>
            <div className="mt-2 text-sm leading-7">{suggestion.responseText}</div>
          </div>
        ))}
        {escalations.map((escalation) => (
          <div key={escalation.id} className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3">
            <div className="text-sm text-zinc-500">Escalated • {escalation.triggerType}</div>
            <div className="mt-2 text-sm leading-7">{escalation.reason}</div>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddNote} className="mt-5 grid gap-3">
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="sf-textarea min-h-28"
          placeholder="Document what the team should know before this conversation is escalated or closed."
        />
        {error ? <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div>
        ) : null}
        <div className="grid gap-2 text-sm">
          <span className="text-zinc-500">Reply tone</span>
          <select
            value={tone}
            onChange={(event) => setTone(event.target.value as "professional" | "friendly" | "empathetic" | "concise")}
            className="sf-input"
          >
            <option value="professional">Professional</option>
            <option value="friendly">Friendly</option>
            <option value="empathetic">Empathetic</option>
            <option value="concise">Concise</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-3">
          <button disabled={isPending} className="btn bg-zinc-900 text-zinc-100 shadow-sm hover:bg-zinc-800">
            {isPending ? "Saving..." : "Add Internal Note"}
          </button>
          <button
            type="button"
            disabled={isPending}
            className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
            onClick={handleSuggestReply}
          >
            Generate AI Reply
          </button>
          <button
            type="button"
            disabled={isPending}
            className="btn bg-white text-zinc-600 shadow-sm hover:text-zinc-900"
            onClick={handleEscalate}
          >
            Escalate to Human
          </button>
        </div>
      </form>
    </div>
  );
}
