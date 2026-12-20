import moment from "moment";
import { InvalidInputError } from "../domain/errors.js";

export function parseDay(value: unknown, field: string): Date {
  const date = typeof value === "string" ? moment.utc(value) : null;
  if (!date?.isValid()) throw new InvalidInputError(`${field} must be a valid date`);
  return date.startOf("day").toDate();
}
