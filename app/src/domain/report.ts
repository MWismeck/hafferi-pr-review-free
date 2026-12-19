export interface DailyTotal {
  day: string;
  orders: number;
  amountCents: number;
}

export interface DateRange {
  from: Date;
  to: Date;
}
