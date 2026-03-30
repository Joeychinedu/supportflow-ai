import { IsIn, IsOptional, IsString, MinLength } from "class-validator";

const articleStatuses = ["draft", "published", "archived"] as const;

export class CreateArticleDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  slug?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsString()
  @MinLength(20)
  content!: string;

  @IsOptional()
  @IsIn(articleStatuses)
  status?: (typeof articleStatuses)[number];
}

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  title?: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  @MinLength(20)
  content?: string;

  @IsOptional()
  @IsIn(articleStatuses)
  status?: (typeof articleStatuses)[number];
}

