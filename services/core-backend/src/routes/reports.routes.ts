import { Router } from "express";
import { asyncHandler } from "../utils/async-handler";
import { requireAuth } from "../middleware/auth.middleware";
import { validateRequest } from "../middleware/validate.middleware";
import { uploadMiddleware } from "../middleware/upload.middleware";
import { createReportSchema } from "./reports.schemas";
import { createReport, getReportsForIncident } from "../controllers/reports.controller";
import { z } from "zod";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  uploadMiddleware.single("media"),
  validateRequest({ body: createReportSchema }),
  asyncHandler(createReport)
);

router.get(
  "/incident/:incidentId",
  validateRequest({ params: z.object({ incidentId: z.string().uuid() }) }),
  asyncHandler(getReportsForIncident)
);

export default router;
