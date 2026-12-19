import type { Order } from "../../domain/order.js";
import type { CursorPage, CursorRequest } from "../../domain/pagination.js";
import type { OrderRepository } from "../ports/order-repository.js";

export class ScrollOrders {
  constructor(private readonly orders: OrderRepository) {}

  async execute({ after, limit }: CursorRequest): Promise<CursorPage<Order>> {
    const rows = await this.orders.listAfter(after, limit + 1);
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return { items, nextCursor: rows.length > limit && last ? last.id + 1 : null };
  }
}
