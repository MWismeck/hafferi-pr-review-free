import type { Order, OrderFilter } from "../../domain/order.js";
import { buildPage, offsetOf, type Page, type PageRequest } from "../../domain/pagination.js";
import type { OrderRepository } from "../ports/order-repository.js";

export class ListOrders {
  constructor(private readonly orders: OrderRepository) {}

  async execute(request: PageRequest, filter: OrderFilter = {}): Promise<Page<Order>> {
    const { items, total } = await this.orders.list(offsetOf(request), request.limit, filter);
    return buildPage(items, total, request);
  }
}
