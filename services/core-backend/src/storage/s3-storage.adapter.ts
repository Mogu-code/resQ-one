import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import path from "path";
import { config } from "../config";
import { StorageAdapter, StoredFile } from "./storage-adapter";
import { ApiError } from "../utils/api-error";

export class S3StorageAdapter implements StorageAdapter {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const { endpoint, bucket, accessKey, secretKey, region } = config.storage.s3;

    if (!bucket || !accessKey || !secretKey) {
      throw new Error(
        "S3 storage driver selected but S3_BUCKET, S3_ACCESS_KEY, or S3_SECRET_KEY is missing from environment"
      );
    }

    this.bucket = bucket;
    this.publicBaseUrl = endpoint ? `${endpoint}/${bucket}` : `https://${bucket}.s3.amazonaws.com`;

    this.client = new S3Client({
      endpoint,
      region: region ?? "us-east-1",
      forcePathStyle: Boolean(endpoint), // required for MinIO / non-AWS S3-compatible endpoints
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      },
    });
  }

  async save(params: { buffer: Buffer; originalName: string; mimeType: string }): Promise<StoredFile> {
    const ext = path.extname(params.originalName);
    const key = `uploads/${randomUUID()}${ext}`;

    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: params.buffer,
          ContentType: params.mimeType,
        })
      );
    } catch (err) {
      throw ApiError.internal(`Failed to upload file to S3-compatible storage: ${(err as Error).message}`);
    }

    return {
      key,
      url: `${this.publicBaseUrl}/${key}`,
    };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })
    );
  }
}
