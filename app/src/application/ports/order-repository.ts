import type { NewOrder, Order, OrderFilter } from "../../domain/order.js";

export interface OrderRepository {
  list(
    offset: number,
    limit: number,
    filter?: OrderFilter,
  ): Promise<{ items: Order[]; total: number }>;
  findById(id: number): Promise<Order | null>;
  create(order: NewOrder): Promise<Order>;
  delete(id: number): Promise<boolean>;
}
