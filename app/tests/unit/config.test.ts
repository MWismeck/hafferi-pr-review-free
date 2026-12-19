import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/config.js";

const required = { DATABASE_URL: "postgres://primary/orders", AUTH_TOKENS: "t:admin" };

function configFile(database: object): string {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "config-")), "default.json");
  writeFileSync(file, JSON.stringify({ database }));
  return file;
}

describe("loadConfig", () => {
  const CONFIG_FILE = configFile({
    readReplicaUrl: "postgres://replica/orders",
    poolSize: 4,
    statementTimeoutMs: 2000,
  });

  it("reads database defaults from the config file", () => {
    expect(loadConfig({ ...required, CONFIG_FILE }).database).toEqual({
      readUrl: "postgres://replica/orders",
      poolSize: 4,
      statementTimeoutMs: 2000,
    });
  });

  it("lets the environment override the defaults", () => {
    const config = loadConfig({
      ...required,
      CONFIG_FILE,
      DATABASE_READ_URL: "postgres://other/orders",
      DB_POOL_SIZE: "20",
    });
    expect(config.database).toMatchObject({ readUrl: "postgres://other/orders", poolSize: 20 });
  });

  it("loads the bundled config file", () => {
    expect(loadConfig(required).database.poolSize).toBe(10);
  });

  it("rejects an invalid config file", () => {
    const invalid = configFile({ poolSize: 0 });
    expect(() => loadConfig({ ...required, CONFIG_FILE: invalid })).toThrow();
  });
});
