import type pg from "pg";
import type { OrderRepository } from "../../application/ports/order-repository.js";
import type { NewOrder, Order, OrderStatus } from "../../domain/order.js";
import type { DailyTotal, DateRange } from "../../domain/report.js";

interface OrderRow {
  id: number;
  customer: string;
  amount_cents: number;
  status: OrderStatus;
  created_at: Date;
}

const COLUMNS = "id, customer, amount_cents, status, created_at";

function toOrder(row: OrderRow): Order {
  return {
    id: row.id,
    customer: row.customer,
    amountCents: row.amount_cents,
    status: row.status,
    createdAt: row.created_at,
  };
}

export class PostgresOrderRepository implements OrderRepository {
  constructor(private readonly pool: pg.Pool) {}

  async list(offset: number, limit: number): Promise<{ items: Order[]; total: number }> {
    const [rows, count] = await Promise.all([
      this.pool.query<OrderRow>(
        `SELECT ${COLUMNS} FROM orders ORDER BY id LIMIT $1 OFFSET $2`,
        [limit, offset],
      ),
      this.pool.query<{ total: string }>("SELECT count(*) AS total FROM orders"),
    ]);
    return { items: rows.rows.map(toOrder), total: Number(count.rows[0]?.total ?? 0) };
  }

  async findById(id: number): Promise<Order | null> {
    const result = await this.pool.query<OrderRow>(
      `SELECT ${COLUMNS} FROM orders WHERE id = $1`,
      [id],
    );
    const row = result.rows[0];
    return row ? toOrder(row) : null;
  }

  async dailyTotals({ from, to }: DateRange): Promise<DailyTotal[]> {
    const result = await this.pool.query<{ day: string; orders: number; amount_cents: string }>(
      `SELECT to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
              count(*)::int AS orders,
              sum(amount_cents) AS amount_cents
         FROM orders
        WHERE created_at >= $1 AND created_at < $2::timestamptz + interval '1 day'
        GROUP BY day
        ORDER BY day`,
      [from, to],
    );
    return result.rows.map((row) => ({
      day: row.day,
      orders: row.orders,
      amountCents: Number(row.amount_cents),
    }));
  }

  async create(order: NewOrder): Promise<Order> {
    const result = await this.pool.query<OrderRow>(
      `INSERT INTO orders (customer, amount_cents) VALUES ($1, $2) RETURNING ${COLUMNS}`,
      [order.customer, order.amountCents],
    );
    return toOrder(result.rows[0] as OrderRow);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.pool.query("DELETE FROM orders WHERE id = $1", [id]);
    return result.rowCount === 1;
  }
}
