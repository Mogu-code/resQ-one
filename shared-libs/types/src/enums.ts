// Domain types shared between core-backend (Prisma models) and web-dashboard (UI).
// Keep these in sync with services/core-backend/prisma/schema.prisma manually —
// Prisma enums are generated server-side; this file is the client/shared mirror.
//
// Deliberately implemented as string literal union types (not TypeScript `enum`):
// these values cross the JSON/HTTP boundary as plain strings, and TS enums are
// nominal types that don't structurally match a plain string coming back from
// an API response or a <select> element's value — using enums here would force
// every call site to import and re-wrap plain strings for no real benefit.

export type UserRole = "CITIZEN" | "OPERATOR" | "FIELD_RESPONDER" | "AGENCY_ADMIN" | "SYSTEM_ADMIN";
export const USER_ROLES: UserRole[] = ["CITIZEN", "OPERATOR", "FIELD_RESPONDER", "AGENCY_ADMIN", "SYSTEM_ADMIN"];

export type AgencyType = "FIRE" | "POLICE" | "MEDICAL" | "DISASTER_MGMT" | "NGO";
export const AGENCY_TYPES: AgencyType[] = ["FIRE", "POLICE", "MEDICAL", "DISASTER_MGMT", "NGO"];

export type DisasterType =
  | "FLOOD"
  | "FIRE"
  | "EARTHQUAKE"
  | "LANDSLIDE"
  | "BUILDING_COLLAPSE"
  | "CYCLONE"
  | "OTHER";
export const DISASTER_TYPES: DisasterType[] = [
  "FLOOD",
  "FIRE",
  "EARTHQUAKE",
  "LANDSLIDE",
  "BUILDING_COLLAPSE",
  "CYCLONE",
  "OTHER",
];

export type IncidentStatus =
  | "PENDING_VALIDATION"
  | "VALIDATED"
  | "PRIORITIZED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED"
  | "REJECTED";
export const INCIDENT_STATUSES: IncidentStatus[] = [
  "PENDING_VALIDATION",
  "VALIDATED",
  "PRIORITIZED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED",
];

export type Severity = "MINOR" | "MODERATE" | "SEVERE" | "CRITICAL";
export const SEVERITIES: Severity[] = ["MINOR", "MODERATE", "SEVERE", "CRITICAL"];

export type ReportMediaType = "IMAGE" | "VIDEO" | "NONE";

export type ReportValidationStatus = "PENDING" | "VALID" | "DUPLICATE" | "REJECTED";

export type ResourceType =
  | "AMBULANCE"
  | "FIRE_TRUCK"
  | "RESCUE_BOAT"
  | "MEDICAL_TEAM"
  | "POLICE_UNIT"
  | "HEAVY_MACHINERY";
export const RESOURCE_TYPES: ResourceType[] = [
  "AMBULANCE",
  "FIRE_TRUCK",
  "RESCUE_BOAT",
  "MEDICAL_TEAM",
  "POLICE_UNIT",
  "HEAVY_MACHINERY",
];

export type ResourceStatus = "AVAILABLE" | "EN_ROUTE" | "ON_SCENE" | "UNAVAILABLE";
export const RESOURCE_STATUSES: ResourceStatus[] = ["AVAILABLE", "EN_ROUTE", "ON_SCENE", "UNAVAILABLE"];

export type TimelineActorType = "SYSTEM" | "AGENT" | "HUMAN";
