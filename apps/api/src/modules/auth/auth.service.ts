import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { MailerService } from "../common/mailer.service.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import { ForgotPasswordDto, LoginDto, ResetPasswordDto, SignupDto } from "./dto/auth.dto.js";
import { generateSessionToken, hashPassword, hashToken, slugifyWorkspaceName, verifyPassword } from "./auth.utils.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailerService: MailerService,
  ) {}

  private async createSession(userId: string) {
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);

    await this.prisma.session.create({
      data: {
        userId,
        refreshTokenHash: hashToken(token),
        expiresAt,
      },
    });

    return {
      token,
      expiresAt,
    };
  }

  private async createPasswordToken(userId: string) {
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 2);

    await this.prisma.passwordResetToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt,
      },
    });

    return {
      token,
      expiresAt,
    };
  }

  async signup(dto: SignupDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException("Email already in use");
    }

    const baseSlug = slugifyWorkspaceName(dto.workspaceName);
    const existingSlugCount = await this.prisma.workspace.count({
      where: {
        slug: {
          startsWith: baseSlug,
        },
      },
    });

    const workspaceSlug = existingSlugCount > 0 ? `${baseSlug}-${existingSlugCount + 1}` : baseSlug;

    const result = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase(),
          passwordHash: hashPassword(dto.password),
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: dto.workspaceName,
          slug: workspaceSlug,
          brandColor: "#D96B2B",
        },
      });

      await tx.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId: user.id,
          role: "owner",
          status: "active",
        },
      });

      return { user, workspace };
    });

    const session = await this.createSession(result.user.id);

    return {
      token: session.token,
      expiresAt: session.expiresAt,
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
      },
      workspace: {
        id: result.workspace.id,
        slug: result.workspace.slug,
        name: result.workspace.name,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        memberships: {
          where: { status: "active" },
          include: {
            workspace: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const membership = user.memberships[0];

    if (!membership) {
      throw new UnauthorizedException("No active workspace membership found");
    }

    const session = await this.createSession(user.id);

    return {
      token: session.token,
      expiresAt: session.expiresAt,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      workspace: {
        id: membership.workspace.id,
        slug: membership.workspace.slug,
        name: membership.workspace.name,
      },
    };
  }

  async forgotPassword(email: ForgotPasswordDto["email"]) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return {
        message: "If an account exists for that email, a reset link has been prepared.",
      };
    }

    const reset = await this.createPasswordToken(user.id);
    const delivery = await this.mailerService.sendPasswordResetEmail(user.email, reset.token);

    return {
      message:
        delivery.mode === "smtp"
          ? "Reset instructions sent to your email."
          : "Reset instructions generated. SMTP is not configured, so a local email preview was saved instead.",
      resetUrl: delivery.mode === "preview" ? `/reset-password/${reset.token}` : undefined,
      delivery,
      expiresAt: reset.expiresAt,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenRecord = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash: hashToken(dto.token),
        usedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: {
          include: {
            memberships: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!tokenRecord) {
      throw new UnauthorizedException("Reset token is invalid or expired");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: tokenRecord.userId },
        data: {
          passwordHash: hashPassword(dto.password),
        },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: {
          usedAt: new Date(),
        },
      }),
      this.prisma.workspaceMember.updateMany({
        where: {
          userId: tokenRecord.userId,
          status: "invited",
        },
        data: {
          status: "active",
        },
      }),
    ]);

    const session = await this.createSession(tokenRecord.userId);
    const workspaceMembership = await this.prisma.workspaceMember.findFirst({
      where: {
        userId: tokenRecord.userId,
        status: "active",
      },
      include: {
        workspace: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return {
      token: session.token,
      expiresAt: session.expiresAt,
      workspace: workspaceMembership
        ? {
            id: workspaceMembership.workspace.id,
            slug: workspaceMembership.workspace.slug,
            name: workspaceMembership.workspace.name,
          }
        : null,
    };
  }

  async logout(token: string) {
    await this.prisma.session.deleteMany({
      where: {
        refreshTokenHash: hashToken(token),
      },
    });

    return { success: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        memberships: {
          where: { status: "active" },
          include: {
            workspace: true,
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      workspaces: user.memberships.map((membership) => ({
        id: membership.workspace.id,
        slug: membership.workspace.slug,
        name: membership.workspace.name,
        role: membership.role,
      })),
    };
  }
}
