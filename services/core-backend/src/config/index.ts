import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().default("12h"),

  CORS_ORIGIN: z.string().default("http://localhost:5173"),

  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  LOCAL_UPLOAD_DIR: z.string().default("/app/uploads"),
  PUBLIC_UPLOAD_BASE_URL: z.string().default("http://localhost:4000/uploads"),

  S3_ENDPOINT: z.string().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_REGION: z.string().optional(),

  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(15),

  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  isProduction: parsed.data.NODE_ENV === "production",

  databaseUrl: parsed.data.DATABASE_URL,

  jwt: {
    secret: parsed.data.JWT_SECRET,
    expiresIn: parsed.data.JWT_EXPIRES_IN,
  },

  corsOrigin: parsed.data.CORS_ORIGIN,

  storage: {
    driver: parsed.data.STORAGE_DRIVER,
    localUploadDir: parsed.data.LOCAL_UPLOAD_DIR,
    publicUploadBaseUrl: parsed.data.PUBLIC_UPLOAD_BASE_URL,
    s3: {
      endpoint: parsed.data.S3_ENDPOINT,
      bucket: parsed.data.S3_BUCKET,
      accessKey: parsed.data.S3_ACCESS_KEY,
      secretKey: parsed.data.S3_SECRET_KEY,
      region: parsed.data.S3_REGION,
    },
    maxUploadSizeMb: parsed.data.MAX_UPLOAD_SIZE_MB,
  },

  logLevel: parsed.data.LOG_LEVEL,
} as const;
