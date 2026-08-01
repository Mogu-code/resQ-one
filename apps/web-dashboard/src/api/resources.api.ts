import { apiClient } from "./client";
import { ResourceDto, AgencyDto } from "@disaster-platform/shared-types";

export async function listResourcesRequest(): Promise<ResourceDto[]> {
  const { data } = await apiClient.get<ResourceDto[]>("/resources");
  return data;
}

export async function updateResourceRequest(
  id: string,
  payload: { status?: string; location?: { lat: number; lng: number } }
): Promise<ResourceDto> {
  const { data } = await apiClient.patch<ResourceDto>(`/resources/${id}`, payload);
  return data;
}

export async function listAgenciesRequest(): Promise<AgencyDto[]> {
  const { data } = await apiClient.get<AgencyDto[]>("/agencies");
  return data;
}
