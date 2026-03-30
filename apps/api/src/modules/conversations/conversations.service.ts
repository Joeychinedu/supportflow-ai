import { Injectable } from "@nestjs/common";
import type { ConversationPriority, ConversationStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { AddConversationNoteDto, AddMessageDto, UpdateConversationDto } from "./dto/conversation.dto.js";

@Injectable()
export class ConversationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return {
      workspaceId: workspace.id,
      items: await this.prisma.conversation
        .findMany({
          where: { workspaceId: workspace.id },
          orderBy: { updatedAt: "desc" },
          select: {
            id: true,
            subject: true,
            status: true,
            priority: true,
            updatedAt: true,
            customer: { select: { name: true } },
            assignedTo: { select: { firstName: true, lastName: true } },
          },
        })
        .then((items) =>
          items.map((item) => ({
            id: item.id,
            subject: item.subject,
            customerName: item.customer.name,
            status: item.status,
            priority: item.priority,
            assignedTo: item.assignedTo ? `${item.assignedTo.firstName} ${item.assignedTo.lastName}` : null,
            updatedAt: item.updatedAt.toISOString(),
          })),
        ),
    };
  }

  async get(workspaceId: string, conversationId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: {
        id: conversationId,
        workspaceId: workspace.id,
      },
      include: {
        customer: true,
        messages: {
          orderBy: { createdAt: "asc" },
        },
        notes: {
          orderBy: { createdAt: "desc" },
          include: {
            author: { select: { firstName: true, lastName: true } },
          },
        },
        suggestions: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
        escalations: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    return {
      workspaceId: workspace.id,
      id: conversation.id,
      subject: conversation.subject,
      status: conversation.status,
      customer: {
        name: conversation.customer.name,
        email: conversation.customer.email,
        company: conversation.customer.company,
      },
      aiSuggestions: conversation.suggestions.map((suggestion) => ({
        id: suggestion.id,
        tone: suggestion.tone,
        responseText: suggestion.responseText,
        confidenceScore: suggestion.confidenceScore,
        createdAt: suggestion.createdAt.toISOString(),
      })),
      escalations: conversation.escalations.map((escalation) => ({
        id: escalation.id,
        reason: escalation.reason,
        triggerType: escalation.triggerType,
        createdAt: escalation.createdAt.toISOString(),
      })),
      messages: conversation.messages.map((message) => ({
        id: message.id,
        senderType: message.senderType,
        content: message.content,
        confidenceScore: message.confidenceScore,
        citations: Array.isArray(message.sourceCitationsJson) ? (message.sourceCitationsJson as string[]) : [],
        createdAt: message.createdAt.toISOString(),
      })),
      notes: conversation.notes.map((note) => ({
        id: note.id,
        author: `${note.author.firstName} ${note.author.lastName}`,
        content: note.content,
      })),
    };
  }

  async update(workspaceId: string, conversationId: string, body: UpdateConversationDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: {
        id: conversationId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    return this.prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        status: body.status as ConversationStatus | undefined,
        priority: body.priority as ConversationPriority | undefined,
      },
    });
  }

  async addMessage(workspaceId: string, conversationId: string, body: AddMessageDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: {
        id: conversationId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    return this.prisma.conversationMessage.create({
      data: {
        conversationId: conversation.id,
        senderType: "agent",
        content: body.content.trim(),
      },
    });
  }

  async getMessages(workspaceId: string, conversationId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const conversation = await this.prisma.conversation.findFirstOrThrow({
      where: {
        id: conversationId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    const messages = await this.prisma.conversationMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "asc" },
    });

    return {
      workspaceId: workspace.id,
      conversationId: conversation.id,
      items: messages.map((m) => ({
        id: m.id,
        senderType: m.senderType,
        content: m.content,
        confidenceScore: m.confidenceScore,
        createdAt: m.createdAt.toISOString(),
      })),
    };
  }

  async addNote(workspaceId: string, conversationId: string, body: AddConversationNoteDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const member = await this.prisma.workspaceMember.findFirstOrThrow({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "asc" },
    });

    return {
      workspaceId: workspace.id,
      conversationId,
      note: await this.prisma.conversationNote.create({
        data: {
          conversationId,
          authorId: member.userId,
          content: body.content.trim(),
        },
      }),
    };
  }
}
