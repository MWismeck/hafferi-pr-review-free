import type { Order } from "./order.js";
import type { AuthenticatedUser } from "./user.js";

export function canDeleteOrder(actor: AuthenticatedUser, order: Order): boolean {
  return actor.role === "admin" || order.status !== "pending";
}
