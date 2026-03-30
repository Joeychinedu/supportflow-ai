import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import { WorkspaceGuard } from "../auth/workspace.guard.js";
import { AddConversationNoteDto, AddMessageDto, UpdateConversationDto } from "./dto/conversation.dto.js";
import { ConversationsService } from "./conversations.service.js";

@UseGuards(SessionAuthGuard, WorkspaceGuard)
@Controller("workspaces/:workspaceId/conversations")
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  list(@Param("workspaceId") workspaceId: string) {
    return this.conversationsService.list(workspaceId);
  }

  @Get(":conversationId")
  get(@Param("workspaceId") workspaceId: string, @Param("conversationId") conversationId: string) {
    return this.conversationsService.get(workspaceId, conversationId);
  }

  @Patch(":conversationId")
  update(
    @Param("workspaceId") workspaceId: string,
    @Param("conversationId") conversationId: string,
    @Body() body: UpdateConversationDto,
  ) {
    return this.conversationsService.update(workspaceId, conversationId, body);
  }

  @Post(":conversationId/messages")
  addMessage(
    @Param("workspaceId") workspaceId: string,
    @Param("conversationId") conversationId: string,
    @Body() body: AddMessageDto,
  ) {
    return this.conversationsService.addMessage(workspaceId, conversationId, body);
  }

  @Get(":conversationId/messages")
  getMessages(
    @Param("workspaceId") workspaceId: string,
    @Param("conversationId") conversationId: string,
  ) {
    return this.conversationsService.getMessages(workspaceId, conversationId);
  }

  @Post(":conversationId/notes")
  addNote(
    @Param("workspaceId") workspaceId: string,
    @Param("conversationId") conversationId: string,
    @Body() body: AddConversationNoteDto,
  ) {
    return this.conversationsService.addNote(workspaceId, conversationId, body);
  }
}
