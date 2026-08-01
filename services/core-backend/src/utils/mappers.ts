import {
  Incident,
  Report,
  Resource,
  TimelineEvent,
  User,
  Agency,
} from "@prisma/client";
import {
  IncidentDto,
  ReportDto,
  ResourceDto,
  TimelineEventDto,
  UserDto,
  AgencyDto,
} from "@disaster-platform/shared-types";

export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role as UserDto["role"],
    agencyId: user.agencyId,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toAgencyDto(agency: Agency): AgencyDto {
  return {
    id: agency.id,
    name: agency.name,
    type: agency.type as AgencyDto["type"],
    createdAt: agency.createdAt.toISOString(),
  };
}

export function toIncidentDto(incident: Incident & { reports?: Report[] }): IncidentDto {
  return {
    id: incident.id,
    disasterType: incident.disasterType as IncidentDto["disasterType"],
    status: incident.status as IncidentDto["status"],
    severity: incident.severity as IncidentDto["severity"],
    severityConfidence: incident.severityConfidence,
    priorityScore: incident.priorityScore,
    location: { lat: incident.locationLat, lng: incident.locationLng },
    address: incident.address,
    reportedById: incident.reportedById,
    createdAt: incident.createdAt.toISOString(),
    updatedAt: incident.updatedAt.toISOString(),
    resolvedAt: incident.resolvedAt ? incident.resolvedAt.toISOString() : null,
    slaDeadline: incident.slaDeadline ? incident.slaDeadline.toISOString() : null,
    isDuplicateOf: incident.isDuplicateOf,
    reportCount: incident.reports?.length ?? 0,
  };
}

export function toReportDto(report: Report): ReportDto {
  return {
    id: report.id,
    incidentId: report.incidentId,
    submittedById: report.submittedById,
    mediaUrl: report.mediaUrl,
    mediaType: report.mediaType as ReportDto["mediaType"],
    rawDescription: report.rawDescription,
    gpsLat: report.gpsLat,
    gpsLng: report.gpsLng,
    validationStatus: report.validationStatus as ReportDto["validationStatus"],
    createdAt: report.createdAt.toISOString(),
  };
}

export function toResourceDto(resource: Resource): ResourceDto {
  return {
    id: resource.id,
    agencyId: resource.agencyId,
    type: resource.type as ResourceDto["type"],
    status: resource.status as ResourceDto["status"],
    location:
      resource.locationLat != null && resource.locationLng != null
        ? { lat: resource.locationLat, lng: resource.locationLng }
        : null,
    lastUpdatedAt: resource.lastUpdatedAt.toISOString(),
  };
}

export function toTimelineEventDto(event: TimelineEvent): TimelineEventDto {
  return {
    id: event.id,
    incidentId: event.incidentId,
    eventType: event.eventType,
    payload: event.payload as Record<string, unknown>,
    actorType: event.actorType as TimelineEventDto["actorType"],
    actorId: event.actorId,
    createdAt: event.createdAt.toISOString(),
  };
}
