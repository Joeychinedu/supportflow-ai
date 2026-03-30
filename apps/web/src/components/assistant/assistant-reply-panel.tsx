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
      <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
        <div className="rounded-xl border border-gray-200/60 bg-gray-50/80 p-5">
          <div className="text-sm text-gray-500">Prompt</div>
          <p className="mt-3 text-sm leading-7 text-gray-700">Customer asks why Shopify sync stopped after rotating API credentials.</p>
        </div>
        <div className="mt-4 rounded-xl bg-blue-50 p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm text-blue-600/70">Grounded answer</div>
            <div className="text-sm text-blue-600/80">Confidence {assist.confidenceScore}</div>
          </div>
          <p className="mt-3 text-sm leading-7 text-gray-700">{assist.answer}</p>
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
                  ? "rounded-lg bg-linear-to-t from-blue-600 to-blue-500 px-4 py-3 text-sm text-white shadow-sm"
                  : "rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm text-gray-600 hover:bg-gray-50"
              }
            >
              {option[0].toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Cited sources</h2>
          <div className="mt-5 grid gap-3">
            {assist.citations.map((source) => (
              <div key={source.title} className="rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm">
                <div className="font-medium text-gray-800">{source.title}</div>
                <div className="mt-1 text-xs text-gray-500">{source.section}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/60 bg-white/70 backdrop-blur-sm p-6 shadow-lg shadow-black/[0.03]">
          <div className="flex items-center justify-between">
            <h2 className="font-inter-tight text-2xl font-semibold text-gray-800">Suggested reply</h2>
            <div className="text-sm text-gray-500">{isPending ? "Generating..." : `Tone: ${tone}`}</div>
          </div>
          <p className="mt-4 text-sm leading-7 text-gray-500">
            {reply?.suggestion ??
              "Generate a tone-matched reply to persist the suggestion into conversation history and preview what agents can send."}
          </p>
          {reply ? (
            <div className="mt-4 rounded-lg border border-gray-200/60 bg-white px-4 py-3 text-sm text-gray-500">
              Confidence {reply.confidenceScore}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
