import { InvalidInputError } from "../../domain/errors.js";
import type { DailyTotal, DateRange } from "../../domain/report.js";
import type { OrderRepository } from "../ports/order-repository.js";

const MAX_DAYS = 92;
const DAY_MS = 24 * 60 * 60 * 1000;

export class DailyReport {
  constructor(private readonly orders: OrderRepository) {}

  execute(range: DateRange): Promise<DailyTotal[]> {
    const days = (range.to.getTime() - range.from.getTime()) / DAY_MS;
    if (days < 0) throw new InvalidInputError("from must not be after to");
    if (days >= MAX_DAYS) throw new InvalidInputError(`Range is limited to ${MAX_DAYS} days`);
    return this.orders.dailyTotals(range);
  }
}
