import { Router } from "express";
import { asyncHandler } from "../utils/async-handler";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validate.middleware";
import {
  createResourceSchema,
  updateResourceSchema,
  resourceIdParamSchema,
  resourceListQuerySchema,
} from "./resources.schemas";
import { createResource, listResources, updateResource } from "../controllers/resources.controller";

const router = Router();

router.use(requireAuth);

router.get("/", validateRequest({ query: resourceListQuerySchema }), asyncHandler(listResources));

router.post(
  "/",
  requireRole("AGENCY_ADMIN", "SYSTEM_ADMIN"),
  validateRequest({ body: createResourceSchema }),
  asyncHandler(createResource)
);

router.patch(
  "/:id",
  requireRole("OPERATOR", "FIELD_RESPONDER", "AGENCY_ADMIN", "SYSTEM_ADMIN"),
  validateRequest({ params: resourceIdParamSchema, body: updateResourceSchema }),
  asyncHandler(updateResource)
);

export default router;
