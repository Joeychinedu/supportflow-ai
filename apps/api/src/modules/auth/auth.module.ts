import { Module } from "@nestjs/common";
import { CommonModule } from "../common/common.module.js";
import { PrismaModule } from "../../prisma/prisma.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { SessionAuthGuard } from "./session-auth.guard.js";
import { WorkspaceGuard } from "./workspace.guard.js";
import { RolesGuard } from "./roles.guard.js";

@Module({
  imports: [PrismaModule, CommonModule],
  controllers: [AuthController],
  providers: [AuthService, SessionAuthGuard, WorkspaceGuard, RolesGuard],
  exports: [AuthService, SessionAuthGuard, WorkspaceGuard, RolesGuard],
})
export class AuthModule {}
