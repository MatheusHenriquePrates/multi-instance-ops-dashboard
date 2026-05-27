import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().default(4000),
  HOST: z.string().default("127.0.0.1"),
  SOURCE_API_KEY: z.string().min(1, "SOURCE_API_KEY is required"),
  MOCKS_DIR: z.string().default("./mocks"),
});

export const config = envSchema.parse(process.env);
