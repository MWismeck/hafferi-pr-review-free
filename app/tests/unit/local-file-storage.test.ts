import { describe, expect, it } from "vitest";
import { LocalFileStorage } from "../../src/infrastructure/storage/local-file-storage.js";
import { FILES_DIR } from "../support/test-app.js";

describe("LocalFileStorage", () => {
  const storage = new LocalFileStorage(FILES_DIR);

  it("reads a file from its root", async () => {
    const file = await storage.read(["report.txt"]);
    expect(file?.content.toString().trim()).toBe("hello");
  });

  it("reads a file from a nested folder", async () => {
    const file = await storage.read(["exports", "2026-12", "orders.csv"]);
    expect(file?.name).toBe("orders.csv");
    expect(file?.content.toString()).toContain("id,customer,amount_cents");
  });

  it.each([[[]], [["../outside.txt"]], [["exports/2026-12"]], [["..\\outside.txt"]], [["%2e%2e"]]])(
    "rejects %j",
    async (segments) => {
      expect(await storage.read(segments)).toBeNull();
    },
  );

  it("returns null for a missing file or a folder", async () => {
    expect(await storage.read(["missing.txt"])).toBeNull();
    expect(await storage.read(["exports"])).toBeNull();
  });
});
