import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

const sourceTypes = ["article", "upload", "faq_import", "url_import", "internal_note"] as const;
const sourceStatuses = ["draft", "processing", "ready", "failed"] as const;

export class CreateSourceDto {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsIn(sourceTypes)
  type!: (typeof sourceTypes)[number];

  @IsOptional()
  @IsIn(sourceStatuses)
  status?: (typeof sourceStatuses)[number];

  @IsOptional()
  @IsString()
  @MinLength(3)
  fileName?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  fileSize?: number;

  @IsOptional()
  @IsString()
  @MaxLength(12000)
  content?: string;
}

export class UpdateSourceDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsIn(sourceStatuses)
  status?: (typeof sourceStatuses)[number];

  @IsOptional()
  @IsString()
  ingestionError?: string;
}

export class IngestSourceDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  fileName?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  fileSize?: number;

  @IsOptional()
  @IsString()
  @MaxLength(12000)
  content?: string;
}
