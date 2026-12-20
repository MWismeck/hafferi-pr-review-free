import { createPublicKey, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { RsaSigner } from "../../src/infrastructure/crypto/rsa-signer.js";

describe("RsaSigner", () => {
  const signer = RsaSigner.fromPemFile("orders-2026-12", "config/keys/signing-key.pem");
  const publicKey = createPublicKey(readFileSync("config/keys/signing-key.pub.pem"));

  it("produces signatures that verify with the published key", () => {
    const content = Buffer.from("id,customer\n1,Ana\n");
    const signature = Buffer.from(signer.sign(content), "base64");
    expect(verify("sha256", content, publicKey, signature)).toBe(true);
  });

  it("does not verify tampered content", () => {
    const signature = Buffer.from(signer.sign(Buffer.from("original")), "base64");
    expect(verify("sha256", Buffer.from("tampered"), publicKey, signature)).toBe(false);
  });
});
