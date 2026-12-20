import { readFileSync } from "node:fs";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().min(1),
  DATABASE_READ_URL: z.string().min(1).optional(),
  DB_POOL_SIZE: z.coerce.number().int().min(1).max(100).optional(),
  AUTH_TOKENS: z.string().min(1),
  FILES_DIR: z.string().default("storage/files"),
  MIGRATIONS_DIR: z.string().default("migrations"),
  CONFIG_FILE: z.string().default("config/default.json"),
});

const fileSchema = z.object({
  database: z.object({
    readReplicaUrl: z.string().min(1),
    poolSize: z.number().int().min(1).max(100),
    statementTimeoutMs: z.number().int().positive(),
  }),
});

export interface DatabaseSettings {
  readUrl: string;
  poolSize: number;
  statementTimeoutMs: number;
}

export type Config = z.infer<typeof envSchema> & { database: DatabaseSettings };

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = envSchema.parse(env);
  const defaults = fileSchema.parse(JSON.parse(readFileSync(parsed.CONFIG_FILE, "utf8")));
  return {
    ...parsed,
    database: {
      readUrl: parsed.DATABASE_READ_URL ?? defaults.database.readReplicaUrl,
      poolSize: parsed.DB_POOL_SIZE ?? defaults.database.poolSize,
      statementTimeoutMs: defaults.database.statementTimeoutMs,
    },
  };
}
