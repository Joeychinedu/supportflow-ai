"use client";

import { useState, useTransition } from "react";
import { suggestReply } from "@/src/lib/api/client";
import type { AssistResponse, SuggestReplyResponse } from "@/src/lib/api/types";

const tones = ["professional", "friendly", "empathetic", "concise"] as const;

export function AssistantReplyPanel({
  workspaceSlug,
  defaultConversationId = "conv_1",
  assist,
}: {
  workspaceSlug: string;
  defaultConversationId?: string;
  assist: AssistResponse;
}) {
  const [isPending, startTransition] = useTransition();
  const [tone, setTone] = useState<(typeof tones)[number]>("professional");
  const [reply, setReply] = useState<SuggestReplyResponse | null>(null);

  function handleGenerate(nextTone: (typeof tones)[number]) {
    setTone(nextTone);

    startTransition(async () => {
      const result = await suggestReply(workspaceSlug, {
        conversationId: defaultConversationId,
        tone: nextTone,
      });

      setReply(result);
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-lg bg-zinc-800 p-6 text-zinc-200 shadow-2xl">
        <div className="rounded-lg border border-zinc-700/70 bg-zinc-900/40 p-5">
          <div className="text-sm text-zinc-500">Prompt</div>
          <p className="mt-3 text-sm leading-7 text-zinc-300">Customer asks why Shopify sync stopped after rotating API credentials.</p>
        </div>
        <div className="mt-4 rounded-lg bg-zinc-900 p-5 text-white">
          <div className="flex items-center justify-between">
            <div className="text-sm text-white/60">Grounded answer</div>
            <div className="text-sm text-white/70">Confidence {assist.confidenceScore}</div>
          </div>
          <p className="mt-3 text-sm leading-7 text-white/88">{assist.answer}</p>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          {tones.map((option) => (
            <button
              key={option}
              type="button"
              disabled={isPending}
              onClick={() => handleGenerate(option)}
              className={
                tone === option
                  ? "rounded-md bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm"
                  : "rounded-md border border-zinc-700/70 bg-zinc-900/30 px-4 py-3 text-sm text-zinc-300"
              }
            >
              {option[0].toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Cited sources</h2>
          <div className="mt-5 grid gap-3">
            {assist.citations.map((source) => (
              <div key={source.title} className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm">
                <div className="font-medium text-zinc-900">{source.title}</div>
                <div className="mt-1 text-xs text-zinc-500">{source.section}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-transparent p-6 [background:linear-gradient(var(--color-white),var(--color-zinc-50))_padding-box,linear-gradient(120deg,var(--color-zinc-300),var(--color-zinc-100),var(--color-zinc-300))_border-box]">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold text-zinc-900">Suggested reply</h2>
            <div className="text-sm text-zinc-500">{isPending ? "Generating..." : `Tone: ${tone}`}</div>
          </div>
          <p className="mt-4 text-sm leading-7 text-zinc-500">
            {reply?.suggestion ??
              "Generate a tone-matched reply to persist the suggestion into conversation history and preview what agents can send."}
          </p>
          {reply ? (
            <div className="mt-4 rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500">
              Confidence {reply.confidenceScore}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
