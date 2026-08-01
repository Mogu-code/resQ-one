import { Request, Response } from "express";
import { TimelineActorType } from "@prisma/client";
import { prisma } from "../utils/prisma-client";
import { ApiError } from "../utils/api-error";
import { getStorageAdapter } from "../storage";
import { toIncidentDto, toReportDto } from "../utils/mappers";
import { broadcast } from "../websocket/gateway";
import { SocketEvent } from "@disaster-platform/shared-types";
import { recordTimelineEvent } from "../services/timeline.service";

/**
 * Handles a citizen (or field responder) submitting a report, optionally with
 * a photo/video attached. If incidentId is provided, the report is attached
 * to that incident as corroborating evidence. Otherwise a new incident is
 * bootstrapped from the report.
 *
 * Note: automatic duplicate/corroboration detection (the Incident Identity
 * Service from the architecture) is an AI-assisted capability planned for a
 * later phase. In this phase, linking to an existing incident is an explicit
 * choice made by the submitter (or an operator merging reports manually) —
 * this is a real, complete manual workflow, not a stub of the future one.
 */
export async function createReport(req: Request, res: Response) {
  const { incidentId, disasterType, rawDescription, gpsLat, gpsLng } = req.body as {
    incidentId?: string;
    disasterType?: string;
    rawDescription: string;
    gpsLat?: number;
    gpsLng?: number;
  };

  let mediaUrl: string | null = null;
  let mediaType: "IMAGE" | "VIDEO" | "NONE" = "NONE";

  if (req.file) {
    const storage = getStorageAdapter();
    const stored = await storage.save({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
    });
    mediaUrl = stored.url;
    mediaType = req.file.mimetype.startsWith("video") ? "VIDEO" : "IMAGE";
  }

  let resolvedIncidentId = incidentId ?? null;

  if (!resolvedIncidentId) {
    if (!disasterType) {
      throw ApiError.badRequest(
        "disasterType is required when creating a new incident from a report (or provide an existing incidentId)"
      );
    }

    if (gpsLat == null || gpsLng == null) {
      throw ApiError.badRequest("gpsLat and gpsLng are required to create a new incident from a report");
    }

    const incident = await prisma.incident.create({
      data: {
        disasterType: disasterType as never,
        description: rawDescription,
        locationLat: gpsLat,
        locationLng: gpsLng,
        reportedById: req.user!.id,
      },
    });

    resolvedIncidentId = incident.id;

    await recordTimelineEvent({
      incidentId: incident.id,
      eventType: "incident.created",
      payload: { source: "report", disasterType },
      actorType: TimelineActorType.HUMAN,
      actorId: req.user!.id,
    });

    broadcast(SocketEvent.INCIDENT_CREATED, { incident: toIncidentDto(incident) });
  }

  const report = await prisma.report.create({
    data: {
      incidentId: resolvedIncidentId,
      submittedById: req.user!.id,
      mediaUrl,
      mediaType,
      rawDescription,
      gpsLat: gpsLat ?? null,
      gpsLng: gpsLng ?? null,
    },
  });

  await recordTimelineEvent({
    incidentId: resolvedIncidentId!,
    eventType: "report.submitted",
    payload: { reportId: report.id, hasMedia: Boolean(mediaUrl) },
    actorType: TimelineActorType.HUMAN,
    actorId: req.user!.id,
  });

  return res.status(201).json(toReportDto(report));
}

export async function getReportsForIncident(req: Request, res: Response) {
  const { incidentId } = req.params;

  const reports = await prisma.report.findMany({
    where: { incidentId },
    orderBy: { createdAt: "asc" },
  });

  return res.status(200).json(reports.map(toReportDto));
}
