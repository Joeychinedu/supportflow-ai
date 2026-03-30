import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { AssistDto, EscalateDto, SuggestReplyDto } from "./dto/ai.dto.js";
import { AiService } from "./ai.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard)
@Controller("workspaces/:workspaceId/ai")
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post("assist")
  assist(
    @Param("workspaceId") workspaceId: string,
    @Body() body: AssistDto,
  ) {
    return this.aiService.assist(workspaceId, body);
  }

  @Post("suggest-reply")
  suggestReply(
    @Param("workspaceId") workspaceId: string,
    @Body() body: SuggestReplyDto,
  ) {
    return this.aiService.suggestReply(workspaceId, body);
  }

  @Post("escalate")
  escalate(
    @Param("workspaceId") workspaceId: string,
    @Body() body: EscalateDto,
  ) {
    return this.aiService.escalate(workspaceId, body);
  }
}
