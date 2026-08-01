import { PrismaClient } from "@prisma/client";
import { config } from "../config";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Reuse a single PrismaClient instance across hot reloads in dev to avoid
// exhausting the Postgres connection pool.
export const prisma =
  global.__prisma ??
  new PrismaClient({
    log: config.isProduction ? ["error", "warn"] : ["warn"],
  });

if (!config.isProduction) {
  global.__prisma = prisma;
}
