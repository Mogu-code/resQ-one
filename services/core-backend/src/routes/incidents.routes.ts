import { Router } from "express";
import { asyncHandler } from "../utils/async-handler";
import { requireAuth } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/rbac.middleware";
import { validateRequest } from "../middleware/validate.middleware";
import {
  createIncidentSchema,
  updateIncidentStatusSchema,
  updateIncidentSeveritySchema,
  incidentIdParamSchema,
  incidentListQuerySchema,
} from "./incidents.schemas";
import {
  createIncident,
  listIncidents,
  getIncidentById,
  updateIncidentStatus,
  updateIncidentSeverity,
} from "../controllers/incidents.controller";

const router = Router();

router.use(requireAuth);

router.post("/", validateRequest({ body: createIncidentSchema }), asyncHandler(createIncident));

router.get("/", validateRequest({ query: incidentListQuerySchema }), asyncHandler(listIncidents));

router.get("/:id", validateRequest({ params: incidentIdParamSchema }), asyncHandler(getIncidentById));

router.patch(
  "/:id/status",
  requireRole("OPERATOR", "AGENCY_ADMIN", "SYSTEM_ADMIN", "FIELD_RESPONDER"),
  validateRequest({ params: incidentIdParamSchema, body: updateIncidentStatusSchema }),
  asyncHandler(updateIncidentStatus)
);

router.patch(
  "/:id/severity",
  requireRole("OPERATOR", "AGENCY_ADMIN", "SYSTEM_ADMIN"),
  validateRequest({ params: incidentIdParamSchema, body: updateIncidentSeveritySchema }),
  asyncHandler(updateIncidentSeverity)
);

export default router;
