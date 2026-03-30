import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

const tones = ["professional", "friendly", "concise", "empathetic"] as const;

export type ToneVariant = (typeof tones)[number];

export class AssistDto {
  @IsString()
  @MinLength(2)
  message!: string;

  @IsOptional()
  @IsIn(tones)
  tone?: ToneVariant;
}

export class SuggestReplyDto {
  @IsString()
  conversationId!: string;

  @IsOptional()
  @IsIn(tones)
  tone?: ToneVariant;
}

export class EscalateDto {
  @IsString()
  conversationId!: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  reason?: string;

  @IsOptional()
  @IsIn(["high", "urgent"])
  priority?: "high" | "urgent";
}
