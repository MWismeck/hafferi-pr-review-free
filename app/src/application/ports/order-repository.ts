import type { NewOrder, Order } from "../../domain/order.js";
import type { DailyTotal, DateRange } from "../../domain/report.js";

export interface OrderRepository {
  list(offset: number, limit: number): Promise<{ items: Order[]; total: number }>;
  findById(id: number): Promise<Order | null>;
  dailyTotals(range: DateRange): Promise<DailyTotal[]>;
  create(order: NewOrder): Promise<Order>;
  delete(id: number): Promise<boolean>;
}
