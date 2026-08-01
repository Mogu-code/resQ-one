import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { config } from "../config";
import { StorageAdapter, StoredFile } from "./storage-adapter";

export class LocalStorageAdapter implements StorageAdapter {
  private readonly uploadDir: string;
  private readonly publicBaseUrl: string;

  constructor() {
    this.uploadDir = config.storage.localUploadDir;
    this.publicBaseUrl = config.storage.publicUploadBaseUrl;
  }

  async ensureDirExists(): Promise<void> {
    await fs.mkdir(this.uploadDir, { recursive: true });
  }

  async save(params: { buffer: Buffer; originalName: string; mimeType: string }): Promise<StoredFile> {
    await this.ensureDirExists();

    const ext = path.extname(params.originalName) || this.extensionFromMime(params.mimeType);
    const key = `${randomUUID()}${ext}`;
    const filePath = path.join(this.uploadDir, key);

    await fs.writeFile(filePath, params.buffer);

    return {
      key,
      url: `${this.publicBaseUrl}/${key}`,
    };
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    try {
      await fs.unlink(filePath);
    } catch (err: unknown) {
      // If the file is already gone, treat delete as a no-op success.
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        throw err;
      }
    }
  }

  private extensionFromMime(mimeType: string): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "video/mp4": ".mp4",
    };
    return map[mimeType] ?? "";
  }
}
