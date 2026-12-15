
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().min(1),

  ACCESS_TOKEN_SECRET: z.string().min(32),

  APP_LOCK_PASSWORD_HASH: z.string().min(20),

  FRONTEND_URLS: z
    .string()
    .default("http://localhost:5500,http://127.0.0.1:5500"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment configuration:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,

  frontendUrls: parsed.data.FRONTEND_URLS
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
};
