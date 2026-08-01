import { apiClient } from "./client";
import {
  CreateIncidentRequestDto,
  IncidentDetailDto,
  IncidentDto,
  IncidentListQueryDto,
  PaginatedResponseDto,
  UpdateIncidentStatusRequestDto,
} from "@disaster-platform/shared-types";

export async function createIncidentRequest(payload: CreateIncidentRequestDto): Promise<IncidentDto> {
  const { data } = await apiClient.post<IncidentDto>("/incidents", payload);
  return data;
}

export async function listIncidentsRequest(
  query: IncidentListQueryDto = {}
): Promise<PaginatedResponseDto<IncidentDto>> {
  const { data } = await apiClient.get<PaginatedResponseDto<IncidentDto>>("/incidents", { params: query });
  return data;
}

export async function getIncidentDetailRequest(id: string): Promise<IncidentDetailDto> {
  const { data } = await apiClient.get<IncidentDetailDto>(`/incidents/${id}`);
  return data;
}

export async function updateIncidentStatusRequest(
  id: string,
  payload: UpdateIncidentStatusRequestDto
): Promise<IncidentDto> {
  const { data } = await apiClient.patch<IncidentDto>(`/incidents/${id}/status`, payload);
  return data;
}

export async function updateIncidentSeverityRequest(
  id: string,
  severity: "MINOR" | "MODERATE" | "SEVERE" | "CRITICAL"
): Promise<IncidentDto> {
  const { data } = await apiClient.patch<IncidentDto>(`/incidents/${id}/severity`, { severity });
  return data;
}
