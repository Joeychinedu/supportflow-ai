import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { AuditService } from "./audit.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard)
@Controller("workspaces/:workspaceId/audit")
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  getLogs(
    @Param("workspaceId") workspaceId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("entityType") entityType?: string,
    @Query("action") action?: string,
  ) {
    return this.auditService.getLogs(workspaceId, {
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      entityType,
      action,
    });
  }
}
