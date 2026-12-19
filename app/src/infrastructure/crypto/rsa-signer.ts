import { createPrivateKey, sign, type KeyObject } from "node:crypto";
import { readFileSync } from "node:fs";
import type { Signer } from "../../application/ports/signer.js";

export class RsaSigner implements Signer {
  constructor(
    readonly keyId: string,
    private readonly key: KeyObject,
  ) {}

  static fromPemFile(keyId: string, file: string): RsaSigner {
    return new RsaSigner(keyId, createPrivateKey(readFileSync(file)));
  }

  sign(content: Buffer): string {
    return sign("sha256", content, this.key).toString("base64");
  }
}
