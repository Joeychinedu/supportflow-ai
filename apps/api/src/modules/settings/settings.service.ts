import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { CreateApiKeyDto } from "./dto/api-key.dto.js";

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
    });

    const apiKeys = await this.prisma.apiKey.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "desc" },
    });

    return {
      workspaceId: workspace.id,
      branding: {
        name: workspace.name,
        brandColor: workspace.brandColor,
      },
      apiKeys,
    };
  }

  async apiKeys(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return {
      workspaceId: workspace.id,
      items: await this.prisma.apiKey.findMany({
        where: { workspaceId: workspace.id },
        orderBy: { createdAt: "desc" },
      }),
    };
  }

  async branding(workspaceId: string, body: Record<string, unknown>) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return this.prisma.workspace.update({
      where: { id: workspace.id },
      data: {
        name: typeof body["name"] === "string" ? body["name"] : undefined,
        brandColor: typeof body["brandColor"] === "string" ? body["brandColor"] : undefined,
        logoUrl: typeof body["logoUrl"] === "string" ? body["logoUrl"] : undefined,
      },
    });
  }

  async billing(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
    });

    const activeSeats = await this.prisma.workspaceMember.count({
      where: {
        workspaceId: workspace.id,
        status: "active",
      },
    });

    const messagesHandled = await this.prisma.conversationMessage.count({
      where: {
        conversation: {
          workspaceId: workspace.id,
        },
      },
    });

    const aiSuggestions = await this.prisma.aiSuggestion.count({
      where: { workspaceId: workspace.id },
    });

    const amount = workspace.plan === "growth" ? 149 : workspace.plan === "starter" ? 49 : 399;
    const seatsIncluded = workspace.plan === "growth" ? 8 : workspace.plan === "starter" ? 3 : 20;

    return {
      workspaceId: workspace.id,
      plan: workspace.plan,
      status: "active",
      billingCycle: "monthly",
      amount,
      seatsIncluded,
      activeSeats,
      overageRate: 18,
      usage: {
        messagesHandled,
        aiSuggestions,
      },
    };
  }

  async createApiKey(workspaceId: string, body: CreateApiKeyDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return this.prisma.apiKey.create({
      data: {
        workspaceId: workspace.id,
        label: body.label,
        lastFour: body.key.slice(-4),
      },
    });
  }

  async deleteApiKey(workspaceId: string, apiKeyId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const apiKey = await this.prisma.apiKey.findFirstOrThrow({
      where: {
        id: apiKeyId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    await this.prisma.apiKey.delete({
      where: { id: apiKey.id },
    });

    return {
      workspaceId: workspace.id,
      deleted: true,
      apiKeyId,
    };
  }
}
