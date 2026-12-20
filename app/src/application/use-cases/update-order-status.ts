import { ConflictError, NotFoundError } from "../../domain/errors.js";
import type { Order, OrderStatus } from "../../domain/order.js";
import { canTransition } from "../../domain/order-status.js";
import type { OrderRepository } from "../ports/order-repository.js";

export class UpdateOrderStatus {
  constructor(private readonly orders: OrderRepository) {}

  async execute(id: number, status: OrderStatus): Promise<Order> {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundError(`Order ${id} not found`);
    if (!canTransition(order.status, status)) {
      throw new ConflictError(`Cannot change a ${order.status} order to ${status}`);
    }
    const updated = await this.orders.updateStatus(id, order.status, status);
    if (!updated) throw new ConflictError(`Order ${id} was changed concurrently`);
    return updated;
  }
}
