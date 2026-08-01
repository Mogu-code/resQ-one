import { useEffect, useState, useCallback } from "react";
import { IncidentDto, SocketEvent } from "@disaster-platform/shared-types";
import { useSocket } from "../context/SocketContext";
import { listIncidentsRequest } from "../api/incidents.api";

export function useLiveIncidents() {
  const socket = useSocket();
  const [incidents, setIncidents] = useState<IncidentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await listIncidentsRequest({ pageSize: 100 });
      setIncidents(response.items);
      setError(null);
    } catch {
      setError("Failed to load incidents");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!socket) return;

    const upsert = (incident: IncidentDto) => {
      setIncidents((current) => {
        const idx = current.findIndex((i) => i.id === incident.id);
        if (idx === -1) return [incident, ...current];
        const next = [...current];
        next[idx] = incident;
        return next;
      });
    };

    const handleCreated = (payload: { incident: IncidentDto }) => upsert(payload.incident);
    const handleUpdated = (payload: { incident: IncidentDto }) => upsert(payload.incident);

    socket.on(SocketEvent.INCIDENT_CREATED, handleCreated);
    socket.on(SocketEvent.INCIDENT_UPDATED, handleUpdated);

    return () => {
      socket.off(SocketEvent.INCIDENT_CREATED, handleCreated);
      socket.off(SocketEvent.INCIDENT_UPDATED, handleUpdated);
    };
  }, [socket]);

  return { incidents, loading, error, refresh };
}
