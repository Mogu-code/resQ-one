import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { config } from "./config";
import { logger } from "./utils/logger";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

import authRoutes from "./routes/auth.routes";
import incidentsRoutes from "./routes/incidents.routes";
import reportsRoutes from "./routes/reports.routes";
import resourcesRoutes from "./routes/resources.routes";
import agenciesRoutes from "./routes/agencies.routes";
import healthRoutes from "./routes/health.routes";

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(pinoHttp({ logger }));

  // Serve locally-stored uploads directly. When STORAGE_DRIVER=s3 this
  // directory will simply stay empty/unused — no code path depends on it.
  app.use("/uploads", express.static(config.storage.localUploadDir));

  app.use("/api/v1/health", healthRoutes);
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/incidents", incidentsRoutes);
  app.use("/api/v1/reports", reportsRoutes);
  app.use("/api/v1/resources", resourcesRoutes);
  app.use("/api/v1/agencies", agenciesRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
