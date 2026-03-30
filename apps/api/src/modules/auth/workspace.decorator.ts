import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const CurrentWorkspace = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<{ workspace?: unknown }>();
  return request.workspace;
});

export const CurrentMember = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<{ member?: unknown }>();
  return request.member;
});
