import { describe, expect, it } from "vitest";
import { canTransition } from "../../src/domain/order-status.js";

describe("canTransition", () => {
  it("allows a pending order to be paid or cancelled", () => {
    expect(canTransition("pending", "paid")).toBe(true);
    expect(canTransition("pending", "cancelled")).toBe(true);
  });

  it("keeps paid and cancelled orders final", () => {
    for (const to of ["pending", "paid", "cancelled"] as const) {
      expect(canTransition("paid", to)).toBe(false);
      expect(canTransition("cancelled", to)).toBe(false);
    }
  });

  it("does not allow a no-op transition", () => {
    expect(canTransition("pending", "pending")).toBe(false);
  });
});
