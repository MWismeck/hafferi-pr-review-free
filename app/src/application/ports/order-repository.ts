import type { NewOrder, Order } from "../../domain/order.js";

export interface OrderRepository {
  list(offset: number, limit: number): Promise<{ items: Order[]; total: number }>;
  listAfter(after: number, limit: number): Promise<Order[]>;
  findById(id: number): Promise<Order | null>;
  create(order: NewOrder): Promise<Order>;
  delete(id: number): Promise<boolean>;
}
