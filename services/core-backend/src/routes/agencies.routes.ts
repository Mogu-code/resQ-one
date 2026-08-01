import { Router, Request, Response } from "express";
import { prisma } from "../utils/prisma-client";
import { asyncHandler } from "../utils/async-handler";
import { requireAuth } from "../middleware/auth.middleware";
import { toAgencyDto } from "../utils/mappers";

const router = Router();

router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    const agencies = await prisma.agency.findMany({ orderBy: { name: "asc" } });
    return res.status(200).json(agencies.map(toAgencyDto));
  })
);

export default router;
