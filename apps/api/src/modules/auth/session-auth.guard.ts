import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { hashToken } from "./auth.utils.js";

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      auth?: unknown;
    }>();

    const authHeader = request.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

    if (!token) {
      throw new UnauthorizedException("Authentication required");
    }

    const session = await this.prisma.session.findFirst({
      where: {
        refreshTokenHash: hashToken(token),
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: {
          include: {
            memberships: {
              include: {
                workspace: true,
              },
            },
          },
        },
      },
    });

    if (!session) {
      throw new UnauthorizedException("Invalid session");
    }

    request.auth = {
      sessionId: session.id,
      user: session.user,
    };

    return true;
  }
}

