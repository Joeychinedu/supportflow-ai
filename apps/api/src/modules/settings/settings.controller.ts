import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { RolesGuard } from "../auth/roles.guard.js";
import { Roles } from "../auth/roles.decorator.js";
import { CreateApiKeyDto } from "./dto/api-key.dto.js";
import { SettingsService } from "./settings.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard, RolesGuard)
@Controller("workspaces/:workspaceId/settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.get(workspaceId);
  }

  @Roles("owner", "admin")
  @Patch("branding")
  branding(@Param("workspaceId") workspaceId: string, @Body() body: Record<string, unknown>) {
    return this.settingsService.branding(workspaceId, body);
  }

  @Get("api-keys")
  apiKeys(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.apiKeys(workspaceId);
  }

  @Roles("owner", "admin")
  @Post("api-keys")
  createApiKey(@Param("workspaceId") workspaceId: string, @Body() body: CreateApiKeyDto) {
    return this.settingsService.createApiKey(workspaceId, body);
  }

  @Roles("owner", "admin")
  @Delete("api-keys/:apiKeyId")
  deleteApiKey(@Param("workspaceId") workspaceId: string, @Param("apiKeyId") apiKeyId: string) {
    return this.settingsService.deleteApiKey(workspaceId, apiKeyId);
  }

  @Get("billing")
  billing(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.billing(workspaceId);
  }
}
