import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { AuthSession } from "@byteagrox/auth";

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthSession => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthSession }>();
    return request.user;
  },
);
