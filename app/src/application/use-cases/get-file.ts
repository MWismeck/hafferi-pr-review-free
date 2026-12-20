import { NotFoundError } from "../../domain/errors.js";
import type { FileStorage, StoredFile } from "../ports/file-storage.js";

export class GetFile {
  constructor(private readonly storage: FileStorage) {}

  async execute(segments: readonly string[]): Promise<StoredFile> {
    const file = await this.storage.read(segments);
    if (!file) throw new NotFoundError(`File ${segments.join("/")} not found`);
    return file;
  }
}
