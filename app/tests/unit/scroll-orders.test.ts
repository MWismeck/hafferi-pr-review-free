import { beforeEach, describe, expect, it } from "vitest";
import { ScrollOrders } from "../../src/application/use-cases/scroll-orders.js";
import { InMemoryOrderRepository } from "../support/in-memory-order-repository.js";

describe("ScrollOrders", () => {
  let orders: InMemoryOrderRepository;

  beforeEach(async () => {
    orders = new InMemoryOrderRepository();
    await orders.seed(12);
  });

  it("returns a cursor while more orders exist", async () => {
    const page = await new ScrollOrders(orders).execute({ after: 0, limit: 5 });
    expect(page.items.map((order) => order.id)).toEqual([1, 2, 3, 4, 5]);
    expect(page.nextCursor).not.toBeNull();
  });

  it("returns no cursor when the last order fits the page", async () => {
    const page = await new ScrollOrders(orders).execute({ after: 7, limit: 5 });
    expect(page.items.map((order) => order.id)).toEqual([8, 9, 10, 11, 12]);
    expect(page.nextCursor).toBeNull();
  });

  it("returns an empty page past the end", async () => {
    const page = await new ScrollOrders(orders).execute({ after: 12, limit: 5 });
    expect(page).toEqual({ items: [], nextCursor: null });
  });
});
