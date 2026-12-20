import { z } from "zod";

const configSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1),
  AUTH_TOKENS: z.string().min(1),
  FILES_DIR: z.string().default("storage/files"),
  MIGRATIONS_DIR: z.string().default("migrations"),
  SIGNING_KEY_FILE: z.string().default("config/keys/signing-key.pem"),
  SIGNING_KEY_ID: z.string().min(1).default("orders-2026-12"),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return configSchema.parse(env);
}
