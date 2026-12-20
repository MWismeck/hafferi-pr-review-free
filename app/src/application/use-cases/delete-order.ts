import { ForbiddenError, NotFoundError } from "../../domain/errors.js";
import { canDeleteOrder } from "../../domain/order-policy.js";
import type { AuthenticatedUser } from "../../domain/user.js";
import type { OrderRepository } from "../ports/order-repository.js";

export class DeleteOrder {
  constructor(private readonly orders: OrderRepository) {}

  async execute(id: number, actor: AuthenticatedUser): Promise<void> {
    const order = await this.orders.findById(id);
    if (!order) throw new NotFoundError(`Order ${id} not found`);
    if (!canDeleteOrder(actor, order)) {
      throw new ForbiddenError(`Not allowed to delete a ${order.status} order`);
    }
    await this.orders.delete(id);
  }
}
