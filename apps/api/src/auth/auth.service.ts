import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { db, users, farmerProfiles, buyerProfiles } from "@byteagrox/database";
import { UserRole } from "@byteagrox/types";
import { CreateUserDto, LoginDto } from "@byteagrox/validation";
import { eq, or } from "drizzle-orm";

export interface SafeUser {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  role: UserRole;
  isVerified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: SafeUser;
}

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async register(dto: CreateUserDto): Promise<AuthResponse> {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(or(eq(users.email, dto.email), eq(users.phone, dto.phone)))
      .limit(1);

    if (existing) {
      throw new ConflictException(
        "Email or phone number is already registered",
      );
    }

    const passwordHash = await argon2.hash(dto.password);

    const createdUser = await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          email: dto.email,
          phone: dto.phone,
          fullName: dto.fullName,
          role: dto.role,
          passwordHash,
        })
        .returning();

      if (dto.role === UserRole.FARMER) {
        await tx.insert(farmerProfiles).values({
          userId: user.id,
          farmLocation: "Pending setup",
        });
      } else if (dto.role === UserRole.BUYER) {
        await tx.insert(buyerProfiles).values({
          userId: user.id,
        });
      }

      return user;
    });

    return this.buildAuthResponse(createdUser);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);

    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.buildAuthResponse(user);
  }

  async getProfile(userId: string): Promise<SafeUser> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException();
    }

    return this.toSafeUser(user);
  }

  private buildAuthResponse(user: typeof users.$inferSelect): AuthResponse {
    const safeUser = this.toSafeUser(user);
    const accessToken = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { accessToken, user: safeUser };
  }

  private toSafeUser(user: typeof users.$inferSelect): SafeUser {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      fullName: user.fullName,
      role: user.role as UserRole,
      isVerified: user.isVerified,
    };
  }
}
