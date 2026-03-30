import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { AnalyticsModule } from "./modules/analytics/analytics.module.js";
import { AiModule } from "./modules/ai/ai.module.js";
import { AuditModule } from "./modules/audit/audit.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { ConversationsModule } from "./modules/conversations/conversations.module.js";
import { KnowledgeBaseModule } from "./modules/knowledge-base/knowledge-base.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { SettingsModule } from "./modules/settings/settings.module.js";
import { UsersModule } from "./modules/users/users.module.js";
import { WorkspacesModule } from "./modules/workspaces/workspaces.module.js";

const envFileCandidates = [
  resolve(process.cwd(), ".env"),
  resolve(process.cwd(), "apps/api/.env"),
  resolve(process.cwd(), "../../.env"),
].filter((path, index, all) => all.indexOf(path) === index && existsSync(path));

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFileCandidates,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    WorkspacesModule,
    KnowledgeBaseModule,
    ConversationsModule,
    AiModule,
    AnalyticsModule,
    AuditModule,
    SettingsModule,
  ],
})
export class AppModule {}
