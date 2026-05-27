import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().default(5000),
  HOST: z.string().default("127.0.0.1"),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default("redis://localhost:6379/0"),

  SOURCE_API_URL: z.string().url(),
  SOURCE_API_KEY: z.string().min(1, "SOURCE_API_KEY is required"),
  SOURCE_API_TIMEOUT_MS: z.coerce.number().int().default(5000),

  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 chars"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 chars"),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().default(2592000),

  CORS_ORIGINS: z.string().default("http://localhost:3000"),
});

export const config = envSchema.parse(process.env);
export const corsOrigins = config.CORS_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);
