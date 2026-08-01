import {
  UserRole,
  AgencyType,
  DisasterType,
  IncidentStatus,
  Severity,
  ReportMediaType,
  ResourceType,
  ResourceStatus,
} from "./enums";

// ---------- Auth ----------

export interface RegisterRequestDto {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: UserRole; // defaults to CITIZEN server-side; only SYSTEM_ADMIN can set other roles
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface AuthResponseDto {
  accessToken: string;
  user: UserDto;
}

export interface UserDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  agencyId: string | null;
  createdAt: string;
}

// ---------- Agencies ----------

export interface AgencyDto {
  id: string;
  name: string;
  type: AgencyType;
  createdAt: string;
}

// ---------- Incidents ----------

export interface GeoPointDto {
  lat: number;
  lng: number;
}

export interface CreateIncidentRequestDto {
  disasterType: DisasterType;
  description: string;
  location: GeoPointDto;
  address?: string;
}

export interface UpdateIncidentStatusRequestDto {
  status: IncidentStatus;
  reason?: string;
}

export interface IncidentDto {
  id: string;
  disasterType: DisasterType;
  status: IncidentStatus;
  severity: Severity | null;
  severityConfidence: number | null;
  priorityScore: number | null;
  location: GeoPointDto;
  address: string | null;
  reportedById: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  slaDeadline: string | null;
  isDuplicateOf: string | null;
  reportCount: number;
}

export interface IncidentDetailDto extends IncidentDto {
  reports: ReportDto[];
  timeline: TimelineEventDto[];
}

export interface IncidentListQueryDto {
  status?: IncidentStatus;
  disasterType?: DisasterType;
  severity?: Severity;
  bboxMinLat?: number;
  bboxMinLng?: number;
  bboxMaxLat?: number;
  bboxMaxLng?: number;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponseDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

// ---------- Reports ----------

export interface ReportDto {
  id: string;
  incidentId: string | null;
  submittedById: string;
  mediaUrl: string | null;
  mediaType: ReportMediaType;
  rawDescription: string;
  gpsLat: number | null;
  gpsLng: number | null;
  validationStatus: "PENDING" | "VALID" | "DUPLICATE" | "REJECTED";
  createdAt: string;
}

export interface CreateReportRequestDto {
  incidentId?: string; // optional: link directly to existing incident
  disasterType?: DisasterType; // used to bootstrap a new incident if incidentId absent
  rawDescription: string;
  gpsLat?: number;
  gpsLng?: number;
}

// ---------- Resources ----------

export interface ResourceDto {
  id: string;
  agencyId: string;
  type: ResourceType;
  status: ResourceStatus;
  location: GeoPointDto | null;
  lastUpdatedAt: string;
}

export interface UpdateResourceRequestDto {
  status?: ResourceStatus;
  location?: GeoPointDto;
}

export interface CreateResourceRequestDto {
  agencyId: string;
  type: ResourceType;
  status?: ResourceStatus;
  location?: GeoPointDto;
}

// ---------- Timeline / Audit ----------

export interface TimelineEventDto {
  id: string;
  incidentId: string;
  eventType: string;
  payload: Record<string, unknown>;
  actorType: "SYSTEM" | "AGENT" | "HUMAN";
  actorId: string | null;
  createdAt: string;
}

// ---------- Errors ----------

export interface ApiErrorDto {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
