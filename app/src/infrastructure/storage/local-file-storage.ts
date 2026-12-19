import { readFile } from "node:fs/promises";
import path from "node:path";
import type { FileStorage, StoredFile } from "../../application/ports/file-storage.js";

const SAFE_SEGMENT = /^[\w.-]+$/;

export class LocalFileStorage implements FileStorage {
  private readonly root: string;

  constructor(root: string) {
    this.root = path.resolve(root);
  }

  async read(segments: readonly string[]): Promise<StoredFile | null> {
    if (segments.length === 0 || !segments.every((segment) => SAFE_SEGMENT.test(segment))) {
      return null;
    }
    const filePath = path.join(this.root, ...segments);
    try {
      return { name: path.basename(filePath), content: await readFile(filePath) };
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "EISDIR") return null;
      throw error;
    }
  }
}
