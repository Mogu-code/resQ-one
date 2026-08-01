import { Request, Response } from "express";
import { Prisma, TimelineActorType } from "@prisma/client";
import { prisma } from "../utils/prisma-client";
import { ApiError } from "../utils/api-error";
import { toIncidentDto, toReportDto, toTimelineEventDto } from "../utils/mappers";
import { broadcast } from "../websocket/gateway";
import { SocketEvent } from "@disaster-platform/shared-types";
import { recordTimelineEvent } from "../services/timeline.service";
import { computePriorityScore, computeSlaDeadline } from "../services/priority-engine.service";

export async function createIncident(req: Request, res: Response) {
  const { disasterType, description, location, address } = req.body as {
    disasterType: Prisma.IncidentCreateInput["disasterType"];
    description: string;
    location: { lat: number; lng: number };
    address?: string;
  };

  const incident = await prisma.incident.create({
    data: {
      disasterType,
      description,
      locationLat: location.lat,
      locationLng: location.lng,
      address,
      reportedById: req.user!.id,
    },
  });

  await recordTimelineEvent({
    incidentId: incident.id,
    eventType: "incident.created",
    payload: { disasterType, location, address },
    actorType: TimelineActorType.HUMAN,
    actorId: req.user!.id,
  });

  broadcast(SocketEvent.INCIDENT_CREATED, { incident: toIncidentDto(incident) });

  return res.status(201).json(toIncidentDto(incident));
}

export async function listIncidents(req: Request, res: Response) {
  const { status, disasterType, severity, bboxMinLat, bboxMinLng, bboxMaxLat, bboxMaxLng, page, pageSize } =
    req.query as unknown as {
      status?: string;
      disasterType?: string;
      severity?: string;
      bboxMinLat?: number;
      bboxMinLng?: number;
      bboxMaxLat?: number;
      bboxMaxLng?: number;
      page: number;
      pageSize: number;
    };

  const where: Prisma.IncidentWhereInput = {};
  if (status) where.status = status as Prisma.IncidentWhereInput["status"];
  if (disasterType) where.disasterType = disasterType as Prisma.IncidentWhereInput["disasterType"];
  if (severity) where.severity = severity as Prisma.IncidentWhereInput["severity"];

  if (bboxMinLat != null && bboxMaxLat != null) {
    where.locationLat = { gte: bboxMinLat, lte: bboxMaxLat };
  }
  if (bboxMinLng != null && bboxMaxLng != null) {
    where.locationLng = { gte: bboxMinLng, lte: bboxMaxLng };
  }

  const [items, total] = await Promise.all([
    prisma.incident.findMany({
      where,
      include: { reports: true },
      orderBy: [{ priorityScore: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.incident.count({ where }),
  ]);

  return res.status(200).json({
    items: items.map(toIncidentDto),
    page,
    pageSize,
    total,
  });
}

export async function getIncidentById(req: Request, res: Response) {
  const { id } = req.params;

  const incident = await prisma.incident.findUnique({
    where: { id },
    include: {
      reports: true,
      timeline: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!incident) {
    throw ApiError.notFound("Incident not found");
  }

  return res.status(200).json({
    ...toIncidentDto(incident),
    reports: incident.reports.map(toReportDto),
    timeline: incident.timeline.map(toTimelineEventDto),
  });
}

export async function updateIncidentStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status, reason } = req.body as { status: string; reason?: string };

  const existing = await prisma.incident.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound("Incident not found");
  }

  const previousStatus = existing.status;

  const updateData: Prisma.IncidentUpdateInput = {
    status: status as Prisma.IncidentUpdateInput["status"],
  };

  if (status === "RESOLVED" || status === "CLOSED") {
    updateData.resolvedAt = new Date();
  }

  const incident = await prisma.incident.update({
    where: { id },
    data: updateData,
  });

  await recordTimelineEvent({
    incidentId: id,
    eventType: "incident.status_changed",
    payload: { previousStatus, newStatus: status, reason: reason ?? null },
    actorType: TimelineActorType.HUMAN,
    actorId: req.user!.id,
  });

  broadcast(SocketEvent.INCIDENT_STATUS_CHANGED, {
    incidentId: id,
    previousStatus,
    newStatus: status,
  });
  broadcast(SocketEvent.INCIDENT_UPDATED, { incident: toIncidentDto(incident) });

  return res.status(200).json(toIncidentDto(incident));
}

/**
 * Manual severity assignment by an operator. This is a real, fully-functional
 * flow in this phase — the AI Severity Suggestion agent (a future phase) will
 * populate the same fields with a suggested value + confidence, which the
 * operator then confirms via this same endpoint. Nothing here is a stub.
 */
export async function updateIncidentSeverity(req: Request, res: Response) {
  const { id } = req.params;
  const { severity } = req.body as { severity: "MINOR" | "MODERATE" | "SEVERE" | "CRITICAL" };

  const existing = await prisma.incident.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound("Incident not found");
  }

  const priorityScore = computePriorityScore({ severity, disasterType: existing.disasterType });
  const slaDeadline = computeSlaDeadline(severity);

  const incident = await prisma.incident.update({
    where: { id },
    data: {
      severity,
      severityConfidence: 1.0, // manual assignment is treated as full confidence
      priorityScore,
      slaDeadline,
      status: existing.status === "PENDING_VALIDATION" ? "PRIORITIZED" : existing.status,
    },
  });

  await recordTimelineEvent({
    incidentId: id,
    eventType: "incident.severity_assigned",
    payload: { severity, priorityScore, assignedManually: true },
    actorType: TimelineActorType.HUMAN,
    actorId: req.user!.id,
  });

  broadcast(SocketEvent.INCIDENT_UPDATED, { incident: toIncidentDto(incident) });

  return res.status(200).json(toIncidentDto(incident));
}
