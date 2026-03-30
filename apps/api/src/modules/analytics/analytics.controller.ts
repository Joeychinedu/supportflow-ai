import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { AnalyticsService } from "./analytics.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard)
@Controller("workspaces/:workspaceId/dashboard")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("overview")
  overview(@Param("workspaceId") workspaceId: string) {
    return this.analyticsService.overview(workspaceId);
  }

  @Get("knowledge-health")
  knowledgeHealth(@Param("workspaceId") workspaceId: string) {
    return this.analyticsService.knowledgeHealth(workspaceId);
  }

  @Get("ai-confidence")
  aiConfidence(@Param("workspaceId") workspaceId: string) {
    return this.analyticsService.aiConfidence(workspaceId);
  }
}
