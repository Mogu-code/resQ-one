import { z } from "zod";
import { disasterTypeEnum } from "./incidents.schemas";

export const createReportSchema = z.object({
  incidentId: z.string().uuid().optional(),
  disasterType: disasterTypeEnum.optional(),
  rawDescription: z.string().min(3).max(2000),
  gpsLat: z.coerce.number().min(-90).max(90).optional(),
  gpsLng: z.coerce.number().min(-180).max(180).optional(),
});
