import type { OrderRepository } from "../../src/application/ports/order-repository.js";
import type { NewOrder, Order } from "../../src/domain/order.js";
import type { DailyTotal, DateRange } from "../../src/domain/report.js";

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<number, Order>();
  private nextId = 1;

  async list(offset: number, limit: number): Promise<{ items: Order[]; total: number }> {
    const all = [...this.orders.values()].sort((a, b) => a.id - b.id);
    return { items: all.slice(offset, offset + limit), total: all.length };
  }

  async findById(id: number): Promise<Order | null> {
    return this.orders.get(id) ?? null;
  }

  async dailyTotals({ from, to }: DateRange): Promise<DailyTotal[]> {
    const end = to.getTime() + 24 * 60 * 60 * 1000;
    const totals = new Map<string, DailyTotal>();
    for (const order of this.orders.values()) {
      const time = order.createdAt.getTime();
      if (time < from.getTime() || time >= end) continue;
      const day = order.createdAt.toISOString().slice(0, 10);
      const total = totals.get(day) ?? { day, orders: 0, amountCents: 0 };
      totals.set(day, { day, orders: total.orders + 1, amountCents: total.amountCents + order.amountCents });
    }
    return [...totals.values()].sort((a, b) => a.day.localeCompare(b.day));
  }

  async create(order: NewOrder): Promise<Order> {
    const created: Order = { ...order, id: this.nextId++, status: "pending", createdAt: new Date() };
    this.orders.set(created.id, created);
    return created;
  }

  async delete(id: number): Promise<boolean> {
    return this.orders.delete(id);
  }

  async seed(count: number): Promise<void> {
    for (let i = 1; i <= count; i++) await this.create({ customer: `customer-${i}`, amountCents: i * 100 });
  }
}
