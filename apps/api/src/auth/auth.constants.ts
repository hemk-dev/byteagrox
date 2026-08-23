import { resolve } from "path";
import { config } from "dotenv";

config({ path: resolve(__dirname, "../../../../.env") });

export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export function assertJwtSecretConfigured(): string {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
  }
  return JWT_SECRET;
}
