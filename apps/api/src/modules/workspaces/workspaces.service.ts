import { ConflictException, Injectable } from "@nestjs/common";
import type { MembershipStatus, WorkspaceRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import { MailerService } from "../common/mailer.service.js";
import type {
  InviteWorkspaceMemberDto,
  UpdateWorkspaceDto,
  UpdateWorkspaceMemberDto,
} from "./dto/workspace.dto.js";
import { generateSessionToken, hashToken } from "../auth/auth.utils.js";

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  async list() {
    return this.prisma.workspace.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        plan: true,
        brandColor: true,
      },
    });
  }

  async get(workspaceId: string) {
    return this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: {
        id: true,
        name: true,
        slug: true,
        plan: true,
        brandColor: true,
        logoUrl: true,
      },
    });
  }

  async create(body: { name: string; slug: string }) {
    return this.prisma.workspace.create({
      data: {
        name: body.name,
        slug: body.slug,
      },
    });
  }

  async update(workspaceId: string, body: UpdateWorkspaceDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return this.prisma.workspace.update({
      where: { id: workspace.id },
      data: {
        name: body.name,
        brandColor: body.brandColor,
        logoUrl: body.logoUrl,
      },
    });
  }

  async members(workspaceId: string) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    return {
      workspaceId: workspace.id,
      members: await this.prisma.workspaceMember.findMany({
        where: { workspaceId: workspace.id },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          role: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
    };
  }

  async updateMember(workspaceId: string, memberId: string, body: UpdateWorkspaceMemberDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true },
    });

    const member = await this.prisma.workspaceMember.findFirstOrThrow({
      where: {
        id: memberId,
        workspaceId: workspace.id,
      },
      select: { id: true },
    });

    return this.prisma.workspaceMember.update({
      where: { id: member.id },
      data: {
        role: body.role as WorkspaceRole | undefined,
        status: body.status as MembershipStatus | undefined,
      },
      select: {
        id: true,
        role: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async inviteMember(workspaceId: string, body: InviteWorkspaceMemberDto) {
    const workspace = await this.prisma.workspace.findFirstOrThrow({
      where: {
        OR: [{ id: workspaceId }, { slug: workspaceId }],
      },
      select: { id: true, name: true },
    });

    const email = body.email.toLowerCase().trim();
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const existingMembership = await this.prisma.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId: workspace.id,
            userId: existingUser.id,
          },
        },
      });

      if (existingMembership) {
        throw new ConflictException("User is already a member of this workspace");
      }
    }

    const localName = email.split("@")[0] ?? "invited";
    const firstName = localName.split(/[._-]/)[0] || "Invited";
    const user =
      existingUser ??
      (await this.prisma.user.create({
        data: {
          email,
          passwordHash: "invited-user-placeholder",
          firstName: firstName.charAt(0).toUpperCase() + firstName.slice(1),
          lastName: "Pending",
        },
      }));

    const member = await this.prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: user.id,
        role: body.role as WorkspaceRole,
        status: "invited" as MembershipStatus,
      },
      select: {
        id: true,
        role: true,
        status: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    const token = generateSessionToken();
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2),
      },
    });

    const delivery = await this.mailerService.sendWorkspaceInviteEmail({
      email: user.email,
      inviteToken: token,
      workspaceName: workspace.name,
      role: body.role,
    });

    return {
      member,
      inviteUrl: delivery.mode === "preview" ? `/reset-password/${token}` : undefined,
      delivery,
    };
  }
}
