import request from "supertest";
import { describe, expect, it } from "vitest";
import { USER, createTestApp } from "../support/test-app.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("request context", () => {
  it("generates a request id", async () => {
    const res = await request(createTestApp().app).get("/health").expect(200);
    expect(res.headers["x-request-id"]).toMatch(UUID);
  });

  it("keeps a valid incoming request id", async () => {
    const res = await request(createTestApp().app)
      .get("/health")
      .set("X-Request-Id", "edge-1234abcd")
      .expect(200);
    expect(res.headers["x-request-id"]).toBe("edge-1234abcd");
  });

  it.each(["short", "has spaces in it", "x".repeat(65), "bad\u00e9chars-123"])(
    "replaces an invalid incoming request id: %s",
    async (incoming) => {
      const res = await request(createTestApp().app)
        .get("/health")
        .set("X-Request-Id", incoming)
        .expect(200);
      expect(res.headers["x-request-id"]).toMatch(UUID);
    },
  );

  it("logs one access entry per request without the query string", async () => {
    const { app, accessLog } = createTestApp();
    await request(app).get("/orders?page=2&limit=5").set(USER).expect(200);
    await request(app).get("/orders/999").set(USER).expect(404);
    expect(accessLog).toHaveLength(2);
    expect(accessLog[0]).toMatchObject({ method: "GET", path: "/orders", status: 200 });
    expect(accessLog[1]).toMatchObject({ path: "/orders/999", status: 404 });
    expect(accessLog[0]?.durationMs).toBeGreaterThanOrEqual(0);
  });
});
