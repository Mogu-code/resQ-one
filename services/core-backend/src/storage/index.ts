import { config } from "../config";
import { StorageAdapter } from "./storage-adapter";
import { LocalStorageAdapter } from "./local-storage.adapter";
import { S3StorageAdapter } from "./s3-storage.adapter";

let instance: StorageAdapter | null = null;

export function getStorageAdapter(): StorageAdapter {
  if (instance) return instance;

  instance = config.storage.driver === "s3" ? new S3StorageAdapter() : new LocalStorageAdapter();

  return instance;
}
