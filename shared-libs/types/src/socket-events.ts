import { IncidentDto, ResourceDto, TimelineEventDto } from "./dto";

/**
 * WebSocket event names emitted by the realtime gateway (see
 * services/core-backend/src/websocket) and consumed by the dashboard.
 *
 * This is the authoritative contract between backend and frontend for
 * real-time events. Any new event must be added here first.
 */
export enum SocketEvent {
  INCIDENT_CREATED = "incident:created",
  INCIDENT_UPDATED = "incident:updated",
  INCIDENT_STATUS_CHANGED = "incident:status_changed",
  RESOURCE_UPDATED = "resource:updated",
  TIMELINE_EVENT = "timeline:event",
}

export interface IncidentCreatedPayload {
  incident: IncidentDto;
}

export interface IncidentUpdatedPayload {
  incident: IncidentDto;
}

export interface IncidentStatusChangedPayload {
  incidentId: string;
  previousStatus: string;
  newStatus: string;
}

export interface ResourceUpdatedPayload {
  resource: ResourceDto;
}

export interface TimelineEventPayload {
  event: TimelineEventDto;
}

export type SocketEventPayloadMap = {
  [SocketEvent.INCIDENT_CREATED]: IncidentCreatedPayload;
  [SocketEvent.INCIDENT_UPDATED]: IncidentUpdatedPayload;
  [SocketEvent.INCIDENT_STATUS_CHANGED]: IncidentStatusChangedPayload;
  [SocketEvent.RESOURCE_UPDATED]: ResourceUpdatedPayload;
  [SocketEvent.TIMELINE_EVENT]: TimelineEventPayload;
};
