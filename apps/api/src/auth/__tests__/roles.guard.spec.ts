import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthSession } from "@byteagrox/auth";
import { UserRole } from "@byteagrox/types";
import { RolesGuard } from "../guards/roles.guard";
import { ROLES_KEY } from "../decorators/roles.decorator";

jest.mock("@byteagrox/auth", () => ({
  isAuthorizedRole: jest.fn((session: AuthSession, allowedRoles: UserRole[]) =>
    allowedRoles.includes(session.role),
  ),
}));

describe("RolesGuard", () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  const createContext = (user?: AuthSession): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
      getHandler: () => jest.fn(),
      getClass: () => jest.fn(),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
    jest.spyOn(reflector, "getAllAndOverride").mockReturnValue(undefined);
  });

  it("allows access when no roles metadata is set", () => {
    expect(guard.canActivate(createContext())).toBe(true);
  });

  it("allows access when session role matches required roles", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([UserRole.ADMIN]);
    const session: AuthSession = {
      userId: "1",
      email: "admin@example.com",
      role: UserRole.ADMIN,
    };

    expect(guard.canActivate(createContext(session))).toBe(true);
  });

  it("throws UnauthorizedException when session is missing", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([UserRole.ADMIN]);

    expect(() => guard.canActivate(createContext())).toThrow(
      UnauthorizedException,
    );
  });

  it("throws ForbiddenException when role is insufficient", () => {
    jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([UserRole.ADMIN]);
    const session: AuthSession = {
      userId: "1",
      email: "farmer@example.com",
      role: UserRole.FARMER,
    };

    expect(() => guard.canActivate(createContext(session))).toThrow(
      ForbiddenException,
    );
  });

  it("reads roles metadata from handler and class", () => {
    const spy = jest
      .spyOn(reflector, "getAllAndOverride")
      .mockReturnValue([UserRole.BUYER]);
    const context = createContext({
      userId: "1",
      email: "buyer@example.com",
      role: UserRole.BUYER,
    });

    guard.canActivate(context);

    expect(spy).toHaveBeenCalledWith(ROLES_KEY, expect.any(Array));
  });
});
