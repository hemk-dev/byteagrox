import { BadRequestException, ConflictException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { UserRole } from "@byteagrox/types";
import { AuthController } from "../auth.controller";
import { AuthService } from "../auth.service";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: jest.Mocked<
    Pick<AuthService, "register" | "login" | "getProfile">
  >;

  beforeEach(async () => {
    authService = {
      register: jest.fn(),
      login: jest.fn(),
      getProfile: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get(AuthController);
  });

  describe("register", () => {
    const validBody = {
      email: "farmer@example.com",
      phone: "08012345678",
      fullName: "Test Farmer",
      role: UserRole.FARMER,
      password: "securepass1",
    };

    it("calls AuthService.register with validated input", async () => {
      const response = {
        accessToken: "token",
        user: {
          id: "user-id",
          email: validBody.email,
          phone: validBody.phone,
          fullName: validBody.fullName,
          role: UserRole.FARMER,
          isVerified: false,
        },
      };
      authService.register.mockResolvedValue(response);

      await expect(controller.register(validBody)).resolves.toEqual(response);
      expect(authService.register).toHaveBeenCalledWith(validBody);
    });

    it("throws BadRequestException for invalid input", () => {
      expect(() =>
        controller.register({ email: "not-an-email", password: "short" }),
      ).toThrow(BadRequestException);
      expect(authService.register).not.toHaveBeenCalled();
    });

    it("propagates ConflictException from service", async () => {
      authService.register.mockRejectedValue(
        new ConflictException("Email or phone number is already registered"),
      );

      await expect(controller.register(validBody)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe("login", () => {
    const validBody = {
      email: "farmer@example.com",
      password: "securepass1",
    };

    it("calls AuthService.login with validated input", async () => {
      const response = {
        accessToken: "token",
        user: {
          id: "user-id",
          email: validBody.email,
          phone: "08012345678",
          fullName: "Test Farmer",
          role: UserRole.FARMER,
          isVerified: false,
        },
      };
      authService.login.mockResolvedValue(response);

      await expect(controller.login(validBody)).resolves.toEqual(response);
      expect(authService.login).toHaveBeenCalledWith(validBody);
    });

    it("throws BadRequestException for invalid input", () => {
      expect(() => controller.login({ email: "bad-email" })).toThrow(
        BadRequestException,
      );
      expect(authService.login).not.toHaveBeenCalled();
    });
  });
});
