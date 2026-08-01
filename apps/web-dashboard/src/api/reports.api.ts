import { apiClient } from "./client";
import { ReportDto } from "@disaster-platform/shared-types";

export interface SubmitReportParams {
  incidentId?: string;
  disasterType?: string;
  rawDescription: string;
  gpsLat?: number;
  gpsLng?: number;
  file?: File | null;
}

export async function submitReportRequest(params: SubmitReportParams): Promise<ReportDto> {
  const formData = new FormData();
  if (params.incidentId) formData.append("incidentId", params.incidentId);
  if (params.disasterType) formData.append("disasterType", params.disasterType);
  formData.append("rawDescription", params.rawDescription);
  if (params.gpsLat != null) formData.append("gpsLat", String(params.gpsLat));
  if (params.gpsLng != null) formData.append("gpsLng", String(params.gpsLng));
  if (params.file) formData.append("media", params.file);

  const { data } = await apiClient.post<ReportDto>("/reports", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function getReportsForIncidentRequest(incidentId: string): Promise<ReportDto[]> {
  const { data } = await apiClient.get<ReportDto[]>(`/reports/incident/${incidentId}`);
  return data;
}
