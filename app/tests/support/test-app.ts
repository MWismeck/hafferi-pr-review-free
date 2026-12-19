import { generateKeyPairSync } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApp } from "../../src/http/app.js";
import { StaticTokenAuthenticator } from "../../src/infrastructure/auth/static-token-authenticator.js";
import { RsaSigner } from "../../src/infrastructure/crypto/rsa-signer.js";
import { LocalFileStorage } from "../../src/infrastructure/storage/local-file-storage.js";
import { InMemoryOrderRepository } from "./in-memory-order-repository.js";

export const FILES_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "files");
export const ADMIN = { Authorization: "Bearer test-admin" };
export const USER = { Authorization: "Bearer test-user" };
export const SIGNING_KEYS = generateKeyPairSync("rsa", { modulusLength: 2048 });

export function createTestApp() {
  const orders = new InMemoryOrderRepository();
  const app = buildApp({
    orders,
    files: new LocalFileStorage(FILES_DIR),
    authenticator: StaticTokenAuthenticator.fromSpec("test-admin:admin,test-user:user"),
    signer: new RsaSigner("test-key", SIGNING_KEYS.privateKey),
  });
  return { app, orders };
}
