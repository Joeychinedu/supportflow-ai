import { IsIn, IsOptional, IsString, MinLength } from "class-validator";
import { IsEmail } from "class-validator";

const memberRoles = ["owner", "admin", "support_agent"] as const;
const memberStatuses = ["active", "invited", "disabled"] as const;

export class UpdateWorkspaceDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  brandColor?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;
}

export class UpdateWorkspaceMemberDto {
  @IsOptional()
  @IsIn(memberRoles)
  role?: (typeof memberRoles)[number];

  @IsOptional()
  @IsIn(memberStatuses)
  status?: (typeof memberStatuses)[number];
}

export class InviteWorkspaceMemberDto {
  @IsEmail()
  email!: string;

  @IsIn(memberRoles)
  role!: (typeof memberRoles)[number];
}
