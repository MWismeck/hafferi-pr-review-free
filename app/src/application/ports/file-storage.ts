export interface StoredFile {
  name: string;
  content: Buffer;
}

export interface FileStorage {
  read(segments: readonly string[]): Promise<StoredFile | null>;
}
