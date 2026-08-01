import { createServer } from "http";
import { createApp } from "./app";
import { config } from "./config";
import { logger } from "./utils/logger";
import { initWebsocketGateway } from "./websocket/gateway";
import { prisma } from "./utils/prisma-client";

async function main() {
  const app = createApp();
  const httpServer = createServer(app);

  initWebsocketGateway(httpServer);

  httpServer.listen(config.port, () => {
    logger.info(
      { port: config.port, env: config.nodeEnv },
      `Core backend listening on port ${config.port} (${config.nodeEnv})`
    );
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutting down gracefully");
    httpServer.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });

    // Force-exit if graceful shutdown hangs.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((err) => {
  logger.error({ err }, "Fatal error during server startup");
  process.exit(1);
});
