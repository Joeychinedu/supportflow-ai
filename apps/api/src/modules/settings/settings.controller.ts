import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { CreateApiKeyDto } from "./dto/api-key.dto.js";
import { SettingsService } from "./settings.service.js";

@UseGuards(SessionAuthGuard)
@Controller("workspaces/:workspaceId/settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  get(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.get(workspaceId);
  }

  @Patch("branding")
  branding(@Param("workspaceId") workspaceId: string, @Body() body: Record<string, unknown>) {
    return this.settingsService.branding(workspaceId, body);
  }

  @Get("api-keys")
  apiKeys(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.apiKeys(workspaceId);
  }

  @Post("api-keys")
  createApiKey(@Param("workspaceId") workspaceId: string, @Body() body: CreateApiKeyDto) {
    return this.settingsService.createApiKey(workspaceId, body);
  }

  @Delete("api-keys/:apiKeyId")
  deleteApiKey(@Param("workspaceId") workspaceId: string, @Param("apiKeyId") apiKeyId: string) {
    return this.settingsService.deleteApiKey(workspaceId, apiKeyId);
  }

  @Get("billing")
  billing(@Param("workspaceId") workspaceId: string) {
    return this.settingsService.billing(workspaceId);
  }
}
