import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthSession, isAuthorizedRole } from "@byteagrox/auth";
import { UserRole } from "@byteagrox/types";
import { ROLES_KEY } from "../decorators/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const allowedRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!allowedRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthSession }>();
    const session = request.user;

    if (!session) {
      throw new UnauthorizedException();
    }

    if (!isAuthorizedRole(session, allowedRoles)) {
      throw new ForbiddenException();
    }

    return true;
  }
}
