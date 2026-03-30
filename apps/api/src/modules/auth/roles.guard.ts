import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "./roles.decorator.js";

const ROLE_HIERARCHY: Record<string, number> = {
  owner: 3,
  admin: 2,
  support_agent: 1,
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<string[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      member?: { role: string };
    }>();

    const memberRole = request.member?.role;
    if (!memberRole) {
      throw new ForbiddenException("Membership information is missing");
    }

    const memberLevel = ROLE_HIERARCHY[memberRole] ?? 0;
    const hasRole = requiredRoles.some((role) => memberLevel >= (ROLE_HIERARCHY[role] ?? 0));

    if (!hasRole) {
      throw new ForbiddenException("Insufficient role permissions");
    }

    return true;
  }
}
