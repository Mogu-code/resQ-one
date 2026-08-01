import { z } from "zod";

export const disasterTypeEnum = z.enum([
  "FLOOD",
  "FIRE",
  "EARTHQUAKE",
  "LANDSLIDE",
  "BUILDING_COLLAPSE",
  "CYCLONE",
  "OTHER",
]);

export const incidentStatusEnum = z.enum([
  "PENDING_VALIDATION",
  "VALIDATED",
  "PRIORITIZED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED",
]);

export const severityEnum = z.enum(["MINOR", "MODERATE", "SEVERE", "CRITICAL"]);

export const createIncidentSchema = z.object({
  disasterType: disasterTypeEnum,
  description: z.string().min(5).max(2000),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  address: z.string().max(300).optional(),
});

export const updateIncidentStatusSchema = z.object({
  status: incidentStatusEnum,
  reason: z.string().max(500).optional(),
});

export const updateIncidentSeveritySchema = z.object({
  severity: severityEnum,
});

export const incidentIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const incidentListQuerySchema = z.object({
  status: incidentStatusEnum.optional(),
  disasterType: disasterTypeEnum.optional(),
  severity: severityEnum.optional(),
  bboxMinLat: z.coerce.number().optional(),
  bboxMinLng: z.coerce.number().optional(),
  bboxMaxLat: z.coerce.number().optional(),
  bboxMaxLng: z.coerce.number().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});
