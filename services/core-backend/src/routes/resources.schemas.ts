import { z } from "zod";

export const resourceTypeEnum = z.enum([
  "AMBULANCE",
  "FIRE_TRUCK",
  "RESCUE_BOAT",
  "MEDICAL_TEAM",
  "POLICE_UNIT",
  "HEAVY_MACHINERY",
]);

export const resourceStatusEnum = z.enum(["AVAILABLE", "EN_ROUTE", "ON_SCENE", "UNAVAILABLE"]);

export const createResourceSchema = z.object({
  agencyId: z.string().uuid(),
  type: resourceTypeEnum,
  status: resourceStatusEnum.optional(),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const updateResourceSchema = z.object({
  status: resourceStatusEnum.optional(),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const resourceIdParamSchema = z.object({
  id: z.string().uuid(),
});

export const resourceListQuerySchema = z.object({
  agencyId: z.string().uuid().optional(),
  status: resourceStatusEnum.optional(),
  type: resourceTypeEnum.optional(),
});
