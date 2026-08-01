export interface StoredFile {
  /** Public or signed URL the client can use to view the file */
  url: string;
  /** Storage-internal key/path, used for later deletion */
  key: string;
}

export interface StorageAdapter {
  save(params: { buffer: Buffer; originalName: string; mimeType: string }): Promise<StoredFile>;
  delete(key: string): Promise<void>;
}
