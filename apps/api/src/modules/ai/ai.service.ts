import { Injectable } from "@nestjs/common";
import type { SuggestionTone } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { EscalateDto, SuggestReplyDto } from "./dto/ai.dto.js";

@Injectable()
export class AiService {
  constructor(private readonly prisma: PrismaService) {}

  async assist(workspaceId: string, body: Record<string, unknown>) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const chunks = await this.prisma.knowledgeChunk.findMany({
      where: { workspaceId: workspace.id },
      take: 3,
      include: {
        article: {
          select: {
            title: true,
          },
        },
      },
    });

    return {
      workspaceId: workspace.id,
      answer:
        "The likely issue is an expired storefront sync token. Ask the customer to reconnect Shopify from Settings > Integrations and retry the failed sync.",
      confidenceScore: 0.87,
      citations: chunks.map((chunk) => ({
        title: chunk.article?.title ?? "Knowledge source",
        section: chunk.content.slice(0, 48),
      })),
      input: body,
    };
  }

  async suggestReply(workspaceId: string, body: SuggestReplyDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const member = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId: workspace.id },
    });

    const suggestionText =
      body.tone === "empathetic"
        ? "Thanks for flagging this. I can see how disruptive this is. The most likely issue is that the Shopify connection token expired after the credential rotation. Please reconnect the integration and retry the sync."
        : body.tone === "friendly"
          ? "Thanks for the heads up. It looks like the Shopify connection probably needs a quick refresh after the credential change. Please reconnect the integration and try the sync again."
          : body.tone === "concise"
            ? "The Shopify token likely expired after credential rotation. Reconnect the integration and retry the sync."
            : "Thanks for flagging this. We found that your Shopify connection likely needs to be refreshed. Please reconnect the integration in Settings and let us know if the sync still does not complete.";

    let savedSuggestion = null;

    if (member) {
      savedSuggestion = await this.prisma.aiSuggestion.create({
        data: {
          workspaceId: workspace.id,
          conversationId: body.conversationId,
          type: "reply",
          tone: (body.tone as SuggestionTone | undefined) ?? "professional",
          promptVersion: "v1",
          responseText: suggestionText,
          confidenceScore: 0.84,
          createdById: member.userId,
        },
      });
    }

    return {
      workspaceId: workspace.id,
      suggestionId: savedSuggestion?.id ?? null,
      tone: body.tone ?? "professional",
      suggestion: suggestionText,
      confidenceScore: 0.84,
    };
  }

  async escalate(workspaceId: string, body: EscalateDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const member = await this.prisma.workspaceMember.findFirst({
      where: { workspaceId: workspace.id },
    });

    const escalation = await this.prisma.escalationEvent.create({
      data: {
        workspaceId: workspace.id,
        conversationId: body.conversationId,
        reason: body.reason ?? "Manual escalation requested",
        triggerType: "manual",
        createdById: member?.userId,
      },
    });

    await this.prisma.conversation.update({
      where: { id: body.conversationId },
      data: { status: "escalated" },
    });

    return {
      workspaceId: workspace.id,
      escalationId: escalation.id,
      escalated: true,
      reason: body.reason ?? "Manual escalation requested",
    };
  }
}
