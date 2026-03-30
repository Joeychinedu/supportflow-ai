import { Module } from "@nestjs/common";
import { AiController } from "./ai.controller.js";
import { AiProviderService } from "./ai-provider.service.js";
import { AiService } from "./ai.service.js";

@Module({
  controllers: [AiController],
  providers: [AiProviderService, AiService],
  exports: [AiService],
})
export class AiModule {}
