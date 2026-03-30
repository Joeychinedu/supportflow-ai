import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";

@Injectable()
export class WorkspaceGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<{
      params?: Record<string, string>;
      headers: Record<string, string | undefined>;
      auth?: { user: { id: string } };
      workspace?: unknown;
      member?: unknown;
    }>();

    const slug =
      request.params?.["workspaceSlug"] ??
      request.params?.["workspaceId"] ??
      request.headers["x-workspace-slug"];

    if (!slug) {
      throw new ForbiddenException("Workspace identifier is required");
    }

    const workspace = await this.prisma.workspace.findFirst({
      where: {
        OR: [{ id: slug }, { slug }],
      },
    });

    if (!workspace) {
      throw new ForbiddenException("Workspace not found");
    }

    const userId = request.auth?.user?.id;
    if (!userId) {
      throw new ForbiddenException("Authentication required");
    }

    const member = await this.prisma.workspaceMember.findFirst({
      where: {
        workspaceId: workspace.id,
        userId,
        status: "active",
      },
    });

    if (!member) {
      throw new ForbiddenException("You are not a member of this workspace");
    }

    request.workspace = workspace;
    request.member = member;

    return true;
  }
}
