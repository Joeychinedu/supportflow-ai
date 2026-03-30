import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { SessionAuthGuard } from "../auth/session-auth.guard.js";
import {
  InviteWorkspaceMemberDto,
  UpdateWorkspaceDto,
  UpdateWorkspaceMemberDto,
} from "./dto/workspace.dto.js";
import { WorkspacesService } from "./workspaces.service.js";

@UseGuards(SessionAuthGuard)
@Controller("workspaces")
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Get()
  list() {
    return this.workspacesService.list();
  }

  @Get(":workspaceId")
  get(@Param("workspaceId") workspaceId: string) {
    return this.workspacesService.get(workspaceId);
  }

  @Post()
  create(@Body() body: { name: string; slug: string }) {
    return this.workspacesService.create(body);
  }

  @Patch(":workspaceId")
  update(@Param("workspaceId") workspaceId: string, @Body() body: UpdateWorkspaceDto) {
    return this.workspacesService.update(workspaceId, body);
  }

  @Get(":workspaceId/members")
  members(@Param("workspaceId") workspaceId: string) {
    return this.workspacesService.members(workspaceId);
  }

  @Post(":workspaceId/members")
  inviteMember(
    @Param("workspaceId") workspaceId: string,
    @Body() body: InviteWorkspaceMemberDto,
  ) {
    return this.workspacesService.inviteMember(workspaceId, body);
  }

  @Patch(":workspaceId/members/:memberId")
  updateMember(
    @Param("workspaceId") workspaceId: string,
    @Param("memberId") memberId: string,
    @Body() body: UpdateWorkspaceMemberDto,
  ) {
    return this.workspacesService.updateMember(workspaceId, memberId, body);
  }
}
