import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

const conversationStatuses = ["open", "pending", "resolved", "escalated"] as const;
const conversationPriorities = ["low", "medium", "high", "urgent"] as const;

export class UpdateConversationDto {
  @IsOptional()
  @IsIn(conversationStatuses)
  status?: (typeof conversationStatuses)[number];

  @IsOptional()
  @IsIn(conversationPriorities)
  priority?: (typeof conversationPriorities)[number];
}

export class AddConversationNoteDto {
  @IsString()
  @MinLength(3)
  content!: string;
}

export class AddMessageDto {
  @IsString()
  @MinLength(1)
  content!: string;
}

