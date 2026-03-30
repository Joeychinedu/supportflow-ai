import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";

interface DashboardOverview {
  stats: {
    openTickets: number;
    resolutionRate: number;
    aiAssistRate: number;
    kbCoverage: number;
  };
  recentConversations: Array<{
    id: string;
    subject: string;
    customerName: string;
    status: string;
    updatedAt: string;
  }>;
  unresolvedTickets: Array<{
    id: string;
    subject: string;
    priority: string;
    assignedTo: string | null;
  }>;
  knowledgeHealth: {
    publishedArticles: number;
    staleSources: number;
    failedIngestions: number;
  };
  aiConfidence: {
    average: number;
    lowConfidenceCount: number;
  };
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(workspaceId: string): Promise<DashboardOverview & { workspaceId: string }> {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const [openTickets, totalTickets, recentConversations, unresolvedTickets, publishedArticles, sources, aiSuggestions] =
      await Promise.all([
        this.prisma.conversation.count({
          where: {
            workspaceId: workspace.id,
            status: { in: ["open", "pending", "escalated"] },
          },
        }),
        this.prisma.conversation.count({ where: { workspaceId: workspace.id } }),
        this.prisma.conversation.findMany({
          where: { workspaceId: workspace.id },
          orderBy: { updatedAt: "desc" },
          take: 5,
          select: {
            id: true,
            subject: true,
            status: true,
            updatedAt: true,
            customer: { select: { name: true } },
          },
        }),
        this.prisma.conversation.findMany({
          where: {
            workspaceId: workspace.id,
            status: { in: ["open", "pending", "escalated"] },
          },
          orderBy: { updatedAt: "desc" },
          take: 5,
          select: {
            id: true,
            subject: true,
            priority: true,
            assignedTo: { select: { firstName: true, lastName: true } },
          },
        }),
        this.prisma.knowledgeArticle.count({
          where: { workspaceId: workspace.id, status: "published" },
        }),
        this.prisma.knowledgeSource.findMany({
          where: { workspaceId: workspace.id },
          select: { status: true },
        }),
        this.prisma.aiSuggestion.findMany({
          where: { workspaceId: workspace.id },
          select: { confidenceScore: true },
        }),
      ]);

    const resolvedTickets = totalTickets - openTickets;
    const readySources = sources.filter((source) => source.status === "ready").length;
    const failedIngestions = sources.filter((source) => source.status === "failed").length;
    const averageConfidence =
      aiSuggestions.length > 0
        ? aiSuggestions.reduce((sum, item) => sum + item.confidenceScore, 0) / aiSuggestions.length
        : 0;

    return {
      workspaceId: workspace.id,
      stats: {
        openTickets,
        resolutionRate: totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0,
        aiAssistRate: totalTickets > 0 ? Math.round((aiSuggestions.length / totalTickets) * 100) : 0,
        kbCoverage: sources.length > 0 ? Math.round((readySources / sources.length) * 100) : 0,
      },
      recentConversations: recentConversations.map((conversation) => ({
        id: conversation.id,
        subject: conversation.subject,
        customerName: conversation.customer.name,
        status: conversation.status,
        updatedAt: conversation.updatedAt.toISOString(),
      })),
      unresolvedTickets: unresolvedTickets.map((conversation) => ({
        id: conversation.id,
        subject: conversation.subject,
        priority: conversation.priority,
        assignedTo: conversation.assignedTo
          ? `${conversation.assignedTo.firstName} ${conversation.assignedTo.lastName}`
          : null,
      })),
      knowledgeHealth: {
        publishedArticles,
        staleSources: sources.filter((source) => source.status === "processing").length,
        failedIngestions,
      },
      aiConfidence: {
        average: Number(averageConfidence.toFixed(2)),
        lowConfidenceCount: aiSuggestions.filter((item) => item.confidenceScore < 0.72).length,
      },
    };
  }

  async knowledgeHealth(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const [articles, sources] = await Promise.all([
      this.prisma.knowledgeArticle.count({
        where: { workspaceId: workspace.id, status: "published" },
      }),
      this.prisma.knowledgeSource.findMany({
        where: { workspaceId: workspace.id },
        select: { status: true },
      }),
    ]);

    return {
      workspaceId: workspace.id,
      coverage: sources.length > 0 ? Math.round((articles / sources.length) * 100) : 0,
      staleSources: sources.filter((source) => source.status === "processing").length,
      failedIngestions: sources.filter((source) => source.status === "failed").length,
    };
  }

  async aiConfidence(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const suggestions = await this.prisma.aiSuggestion.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { createdAt: "asc" },
      select: {
        confidenceScore: true,
        createdAt: true,
      },
      take: 7,
    });

    const average =
      suggestions.length > 0
        ? suggestions.reduce((sum, item) => sum + item.confidenceScore, 0) / suggestions.length
        : 0;

    return {
      workspaceId: workspace.id,
      average: Number(average.toFixed(2)),
      lowConfidenceCount: suggestions.filter((item) => item.confidenceScore < 0.72).length,
      trend: suggestions.map((item) => ({
        label: item.createdAt.toLocaleDateString("en-US", { weekday: "short" }),
        value: Number(item.confidenceScore.toFixed(2)),
      })),
    };
  }
}
