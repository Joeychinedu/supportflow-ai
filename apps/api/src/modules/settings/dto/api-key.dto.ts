import { IsString, MinLength } from "class-validator";

export class CreateApiKeyDto {
  @IsString()
  @MinLength(2)
  label!: string;

  @IsString()
  @MinLength(8)
  key!: string;
}

