import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

const tones = ["professional", "friendly", "concise", "empathetic"] as const;

export class SuggestReplyDto {
  @IsString()
  conversationId!: string;

  @IsOptional()
  @IsIn(tones)
  tone?: (typeof tones)[number];
}

export class EscalateDto {
  @IsString()
  conversationId!: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  reason?: string;
}

