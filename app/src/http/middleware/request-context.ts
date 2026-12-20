import { randomUUID } from "node:crypto";
import type { RequestHandler } from "express";

const VALID_REQUEST_ID = /^[\w-]{8,64}$/;

export interface AccessLogEntry {
  requestId: string;
  method: string;
  path: string;
  status: number;
  durationMs: number;
}

export type AccessLogger = (entry: AccessLogEntry) => void;

export const jsonAccessLogger: AccessLogger = (entry) => {
  console.log(JSON.stringify({ type: "access", ...entry }));
};

export function requestContext(log: AccessLogger): RequestHandler {
  return (req, res, next) => {
    const incoming = req.get("x-request-id");
    const requestId = incoming && VALID_REQUEST_ID.test(incoming) ? incoming : randomUUID();
    const { method, path } = req;
    const started = process.hrtime.bigint();
    res.locals.requestId = requestId;
    res.set("X-Request-Id", requestId);
    res.on("finish", () => {
      log({
        requestId,
        method,
        path,
        status: res.statusCode,
        durationMs: Number(process.hrtime.bigint() - started) / 1e6,
      });
    });
    next();
  };
}
