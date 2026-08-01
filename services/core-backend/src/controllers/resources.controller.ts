import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../utils/prisma-client";
import { ApiError } from "../utils/api-error";
import { toResourceDto } from "../utils/mappers";
import { broadcast } from "../websocket/gateway";
import { SocketEvent } from "@disaster-platform/shared-types";

export async function createResource(req: Request, res: Response) {
  const { agencyId, type, status, location } = req.body as {
    agencyId: string;
    type: string;
    status?: string;
    location?: { lat: number; lng: number };
  };

  const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
  if (!agency) {
    throw ApiError.badRequest("agencyId does not reference an existing agency");
  }

  const resource = await prisma.resource.create({
    data: {
      agencyId,
      type: type as Prisma.ResourceCreateInput["type"],
      status: (status as Prisma.ResourceCreateInput["status"]) ?? "AVAILABLE",
      locationLat: location?.lat,
      locationLng: location?.lng,
    },
  });

  broadcast(SocketEvent.RESOURCE_UPDATED, { resource: toResourceDto(resource) });

  return res.status(201).json(toResourceDto(resource));
}

export async function listResources(req: Request, res: Response) {
  const { agencyId, status, type } = req.query as { agencyId?: string; status?: string; type?: string };

  const where: Prisma.ResourceWhereInput = {};
  if (agencyId) where.agencyId = agencyId;
  if (status) where.status = status as Prisma.ResourceWhereInput["status"];
  if (type) where.type = type as Prisma.ResourceWhereInput["type"];

  const resources = await prisma.resource.findMany({
    where,
    orderBy: { lastUpdatedAt: "desc" },
  });

  return res.status(200).json(resources.map(toResourceDto));
}

export async function updateResource(req: Request, res: Response) {
  const { id } = req.params;
  const { status, location } = req.body as { status?: string; location?: { lat: number; lng: number } };

  const existing = await prisma.resource.findUnique({ where: { id } });
  if (!existing) {
    throw ApiError.notFound("Resource not found");
  }

  const resource = await prisma.resource.update({
    where: { id },
    data: {
      status: (status as Prisma.ResourceUpdateInput["status"]) ?? undefined,
      locationLat: location?.lat,
      locationLng: location?.lng,
    },
  });

  broadcast(SocketEvent.RESOURCE_UPDATED, { resource: toResourceDto(resource) });

  return res.status(200).json(toResourceDto(resource));
}
