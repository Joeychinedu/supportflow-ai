import { Injectable, Logger } from "@nestjs/common";
import type { SuggestionTone, ConversationPriority, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import { AiProviderService } from "./ai-provider.service.js";
import type { AssistDto, EscalateDto, SuggestReplyDto, ToneVariant } from "./dto/ai.dto.js";

interface Citation {
  source: string;
  content: string;
  relevance: number;
}

const STOP_WORDS = new Set([
  "i", "me", "my", "we", "our", "you", "your", "it", "its", "is", "are",
  "was", "were", "be", "been", "being", "have", "has", "had", "do", "does",
  "did", "will", "would", "shall", "should", "may", "might", "can", "could",
  "a", "an", "the", "and", "but", "or", "nor", "not", "no", "so", "if",
  "then", "than", "too", "very", "just", "about", "above", "after", "again",
  "all", "also", "am", "any", "at", "by", "for", "from", "get", "got",
  "he", "her", "here", "him", "his", "how", "in", "into", "of", "on", "one",
  "only", "other", "out", "own", "same", "she", "some", "such", "that",
  "their", "them", "there", "these", "they", "this", "those", "through",
  "to", "up", "us", "what", "when", "where", "which", "who", "why", "with",
]);

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiProvider: AiProviderService,
  ) {}

  /**
   * Quick-assist: takes a raw customer message, finds relevant knowledge, generates a reply.
   * No conversation context needed — useful for one-off questions or widget previews.
   */
  async assist(workspaceId: string, body: AssistDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const tone: ToneVariant = body.tone ?? "professional";

    const keywords = this.extractKeywords(body.message);
    const chunks = await this.searchKnowledgeChunks(workspace.id, keywords);

    const citations: Citation[] = chunks.map((chunk, index) => ({
      source: chunk.article?.title ?? chunk.source?.name ?? "Knowledge base",
      content: chunk.content.slice(0, 200),
      relevance: Number((1.0 - index * 0.1).toFixed(2)),
    }));

    const systemPrompt = this.buildSystemPrompt(chunks, tone);
    const completion = await this.aiProvider.complete({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: body.message },
      ],
      model: "sf-gpt-4o-mock",
      temperature: 0.7,
      tone,
    });

    const reply = completion.choices[0].message.content;
    const confidence = this.calculateConfidence(chunks, keywords);

    return {
      reply,
      confidence,
      citations,
      tone,
      model: completion.model,
      usage: completion.usage,
      autoEscalate: confidence < 0.6,
    };
  }

  /**
   * Conversation-aware suggestion: fetches messages from a conversation,
   * finds relevant knowledge, generates a reply, and saves it to the DB.
   */
  async suggestReply(workspaceId: string, body: SuggestReplyDto) {
    const workspace = await this.resolveWorkspace(workspaceId);
    const tone: ToneVariant = body.tone ?? "professional";

    // Fetch recent conversation messages for context
    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: { id: body.conversationId, workspaceId: workspace.id },
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        customer: { select: { name: true } },
      },
    });

    const latestCustomerMessage = conversation.messages.find(
      (m) => m.senderType === "customer",
    );
    const contextText = latestCustomerMessage?.content ?? conversation.subject;

    const keywords = this.extractKeywords(contextText);
    const chunks = await this.searchKnowledgeChunks(workspace.id, keywords);

    const citations: Citation[] = chunks.map((chunk, index) => ({
      source: chunk.article?.title ?? chunk.source?.name ?? "Knowledge base",
      content: chunk.content.slice(0, 200),
      relevance: Number((1.0 - index * 0.1).toFixed(2)),
    }));

    // Build message history for the provider
    const conversationMessages = [...conversation.messages]
      .reverse()
      .map((m) => ({
        role: (m.senderType === "customer" ? "user" : "assistant") as "user" | "assistant",
        content: m.content,
      }));

    const systemPrompt = this.buildSystemPrompt(chunks, tone, conversation.customer?.name);
    const completion = await this.aiProvider.complete({
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationMessages,
      ],
      model: "sf-gpt-4o-mock",
      temperature: 0.7,
      tone,
    });

    const suggestion = completion.choices[0].message.content;
    const confidence = this.calculateConfidence(chunks, keywords);

    // Save suggestion to DB
    const member = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId: workspace.id },
    });

    let savedSuggestion = null;

    if (member) {
      savedSuggestion = await this.prisma.aiSuggestion.create({
        data: {
          workspaceId: workspace.id,
          conversationId: body.conversationId,
          type: "reply",
          tone: (tone as SuggestionTone) ?? "professional",
          promptVersion: "v2-knowledge-retrieval",
          responseText: suggestion,
          confidenceScore: confidence,
          sourceCitationsJson: citations as unknown as Prisma.InputJsonValue,
          createdById: member.userId,
        },
      });
    }

    // Auto-flag for escalation if confidence is low
    if (confidence < 0.6) {
      this.logger.warn(
        `Low confidence (${confidence}) for conversation ${body.conversationId} — flagging for review`,
      );
    }

    return {
      suggestionId: savedSuggestion?.id ?? null,
      reply: suggestion,
      confidence,
      citations,
      tone,
      conversationId: body.conversationId,
      model: completion.model,
      autoEscalate: confidence < 0.6,
    };
  }

  /**
   * Escalates a conversation for human review.
   * Updates status/priority, creates an escalation event, and logs the action.
   */
  async escalate(workspaceId: string, body: EscalateDto) {
    const workspace = await this.resolveWorkspace(workspaceId);

    const member = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId: workspace.id },
    });

    const reason = body.reason ?? "Manual escalation requested";
    const priority: ConversationPriority = (body.priority as ConversationPriority) ?? "high";

    const [escalation] = await this.prisma.$transaction([
      this.prisma.escalationEvent.create({
        data: {
          workspaceId: workspace.id,
          conversationId: body.conversationId,
          reason,
          triggerType: "manual",
          createdById: member?.userId,
        },
      }),
      this.prisma.conversation.update({
        where: { id: body.conversationId },
        data: {
          status: "escalated",
          priority,
        },
      }),
      this.prisma.auditLog.create({
        data: {
          workspaceId: workspace.id,
          actorUserId: member?.userId,
          action: "conversation.escalated",
          entityType: "conversation",
          entityId: body.conversationId,
          metadataJson: {
            reason,
            priority,
            triggerType: "manual",
          },
        },
      }),
    ]);

    return {
      escalationId: escalation.id,
      conversationId: body.conversationId,
      escalated: true,
      reason,
      priority,
    };
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private async resolveWorkspace(workspaceId: string) {
    return this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });
  }

  /**
   * Extract meaningful keywords from text, filtering out stop words and short tokens.
   */
  private extractKeywords(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length >= 3 && !STOP_WORDS.has(word))
      .filter((word, index, arr) => arr.indexOf(word) === index)
      .slice(0, 8);
  }

  /**
   * Search knowledge chunks using ILIKE/contains for each keyword.
   * Returns chunks sorted by how many keywords they match (best first).
   */
  private async searchKnowledgeChunks(workspaceId: string, keywords: string[]) {
    if (keywords.length === 0) {
      return this.prisma.knowledgeChunk.findMany({
        where: { workspaceId },
        take: 3,
        include: {
          article: { select: { title: true } },
          source: { select: { name: true, updatedAt: true } },
        },
      });
    }

    // Query chunks that match ANY keyword
    const chunks = await this.prisma.knowledgeChunk.findMany({
      where: {
        workspaceId,
        OR: keywords.map((keyword) => ({
          content: { contains: keyword, mode: "insensitive" as const },
        })),
      },
      take: 20,
      include: {
        article: { select: { title: true } },
        source: { select: { name: true, updatedAt: true } },
      },
    });

    // Rank by number of keyword matches
    const scored = chunks.map((chunk) => {
      const lowerContent = chunk.content.toLowerCase();
      const matchCount = keywords.filter((kw) => lowerContent.includes(kw)).length;
      return { chunk, matchCount };
    });

    scored.sort((a, b) => b.matchCount - a.matchCount);

    return scored.slice(0, 5).map((s) => s.chunk);
  }

  /**
   * Build a system prompt from matched knowledge chunks.
   * Chunks are injected as numbered references so the provider can cite them.
   */
  private buildSystemPrompt(
    chunks: Array<{ content: string; article?: { title: string } | null; source?: { name: string } | null }>,
    tone: ToneVariant,
    customerName?: string,
  ): string {
    const toneInstruction = {
      professional:
        "Respond in a professional, helpful tone. Be clear and thorough.",
      friendly:
        "Respond in a warm, friendly tone. Be approachable and conversational.",
      empathetic:
        "Respond with empathy and understanding. Acknowledge the customer's frustration and reassure them.",
      concise:
        "Respond briefly and directly. No filler — just the answer and next steps.",
    }[tone];

    const customerContext = customerName
      ? `The customer's name is ${customerName}.`
      : "";

    const chunkSection =
      chunks.length > 0
        ? `\n\nRelevant knowledge base content:\n${chunks
            .map(
              (c, i) =>
                `[${i + 1}] (Source: ${c.article?.title ?? c.source?.name ?? "Knowledge base"}) ${c.content}`,
            )
            .join("\n")}`
        : "\n\nNo matching knowledge base content was found.";

    return [
      "You are a customer support AI assistant for SupportFlow.",
      toneInstruction,
      customerContext,
      "Use the knowledge base content below to answer the customer's question.",
      "Include citation markers like [1], [2] when referencing specific sources.",
      "If the knowledge base doesn't contain a relevant answer, say so honestly and suggest escalation.",
      chunkSection,
    ]
      .filter(Boolean)
      .join(" ");
  }

  /**
   * Calculate a confidence score (0.0 – 1.0) based on:
   * - Number of matching knowledge chunks (more = higher)
   * - Keyword overlap density
   * - Source freshness (chunks from recently updated sources score slightly higher)
   */
  private calculateConfidence(
    chunks: Array<{ content: string; source?: { name: string; updatedAt: Date } | null }>,
    keywords: string[],
  ): number {
    if (chunks.length === 0) return 0.15;
    if (keywords.length === 0) return 0.3;

    // Base score from chunk count (0.4 for 1 chunk, up to 0.65 for 5+)
    const chunkScore = Math.min(0.65, 0.3 + chunks.length * 0.07);

    // Keyword overlap score: what fraction of keywords appear in any chunk
    const allContent = chunks.map((c) => c.content.toLowerCase()).join(" ");
    const matchedKeywords = keywords.filter((kw) => allContent.includes(kw));
    const overlapScore = (matchedKeywords.length / keywords.length) * 0.25;

    // Freshness bonus: if any source was updated in the last 30 days, add a small bonus
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const hasFreshSource = chunks.some(
      (c) => c.source?.updatedAt && c.source.updatedAt > thirtyDaysAgo,
    );
    const freshnessBonus = hasFreshSource ? 0.1 : 0;

    const raw = chunkScore + overlapScore + freshnessBonus;
    return Number(Math.min(1.0, Math.max(0.0, raw)).toFixed(2));
  }
}
