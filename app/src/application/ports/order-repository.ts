import type { NewOrder, Order, OrderStatus } from "../../domain/order.js";

export interface OrderRepository {
  list(offset: number, limit: number): Promise<{ items: Order[]; total: number }>;
  findById(id: number): Promise<Order | null>;
  create(order: NewOrder): Promise<Order>;
  updateStatus(id: number, from: OrderStatus, to: OrderStatus): Promise<Order | null>;
  delete(id: number): Promise<boolean>;
}
