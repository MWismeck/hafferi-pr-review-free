export interface Signer {
  readonly keyId: string;
  sign(content: Buffer): string;
}
