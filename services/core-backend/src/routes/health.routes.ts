import { Router, Request, Response } from "express";
import { prisma } from "../utils/prisma-client";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: "ok", database: "connected" });
  } catch {
    return res.status(503).json({ status: "degraded", database: "unreachable" });
  }
});

export default router;
