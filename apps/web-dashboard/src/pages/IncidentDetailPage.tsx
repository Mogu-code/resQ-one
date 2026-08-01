import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { IncidentDetailDto, IncidentStatus, Severity } from "@disaster-platform/shared-types";
import { getIncidentDetailRequest, updateIncidentStatusRequest, updateIncidentSeverityRequest } from "../api/incidents.api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { SocketEvent } from "@disaster-platform/shared-types";

const STATUS_OPTIONS: IncidentStatus[] = [
  "PENDING_VALIDATION",
  "VALIDATED",
  "PRIORITIZED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
  "REJECTED",
];

const SEVERITY_OPTIONS: Severity[] = ["MINOR", "MODERATE", "SEVERE", "CRITICAL"];

const OPERATOR_ROLES = new Set(["OPERATOR", "AGENCY_ADMIN", "SYSTEM_ADMIN", "FIELD_RESPONDER"]);

export function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const socket = useSocket();
  const [incident, setIncident] = useState<IncidentDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getIncidentDetailRequest(id);
      setIncident(data);
      setError(null);
    } catch {
      setError("Failed to load incident");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!socket || !id) return;

    const handleTimelineEvent = (payload: { event: { incidentId: string } }) => {
      if (payload.event.incidentId === id) {
        void load();
      }
    };
    const handleIncidentUpdated = (payload: { incident: { id: string } }) => {
      if (payload.incident.id === id) {
        void load();
      }
    };

    socket.on(SocketEvent.TIMELINE_EVENT, handleTimelineEvent);
    socket.on(SocketEvent.INCIDENT_UPDATED, handleIncidentUpdated);

    return () => {
      socket.off(SocketEvent.TIMELINE_EVENT, handleTimelineEvent);
      socket.off(SocketEvent.INCIDENT_UPDATED, handleIncidentUpdated);
    };
  }, [socket, id, load]);

  const canOperate = user && OPERATOR_ROLES.has(user.role);

  const handleStatusChange = async (status: IncidentStatus) => {
    if (!id) return;
    setUpdating(true);
    try {
      await updateIncidentStatusRequest(id, { status });
      await load();
    } finally {
      setUpdating(false);
    }
  };

  const handleSeverityChange = async (severity: Severity) => {
    if (!id) return;
    setUpdating(true);
    try {
      await updateIncidentSeverityRequest(id, severity);
      await load();
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="page">Loading incident...</div>;
  if (error || !incident) return <div className="page error-banner">{error ?? "Incident not found"}</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>{incident.disasterType.replace(/_/g, " ")}</h1>
        <span className="incident-status">{incident.status.replace(/_/g, " ")}</span>
      </div>

      <section className="detail-grid">
        <div className="detail-card">
          <h3>Location</h3>
          <p>{incident.address ?? "No address provided"}</p>
          <p className="hint">
            {incident.location.lat.toFixed(5)}, {incident.location.lng.toFixed(5)}
          </p>
        </div>
        <div className="detail-card">
          <h3>Severity</h3>
          <p>{incident.severity ?? "Not yet assessed"}</p>
          {incident.severityConfidence != null && (
            <p className="hint">Confidence: {(incident.severityConfidence * 100).toFixed(0)}%</p>
          )}
        </div>
        <div className="detail-card">
          <h3>Priority Score</h3>
          <p>{incident.priorityScore ?? "—"}</p>
        </div>
        <div className="detail-card">
          <h3>SLA Deadline</h3>
          <p>{incident.slaDeadline ? new Date(incident.slaDeadline).toLocaleString() : "Not set"}</p>
        </div>
      </section>

      {canOperate && (
        <section className="operator-controls">
          <div>
            <label>
              Update status
              <select
                disabled={updating}
                value={incident.status}
                onChange={(e) => void handleStatusChange(e.target.value as IncidentStatus)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div>
            <label>
              Assign severity
              <select
                disabled={updating}
                value={incident.severity ?? ""}
                onChange={(e) => void handleSeverityChange(e.target.value as Severity)}
              >
                <option value="" disabled>
                  Select severity
                </option>
                {SEVERITY_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>
      )}

      <section>
        <h3>Reports ({incident.reports.length})</h3>
        <ul className="report-list">
          {incident.reports.map((report) => (
            <li key={report.id} className="report-item">
              <p>{report.rawDescription}</p>
              {report.mediaUrl && (
                <a href={report.mediaUrl} target="_blank" rel="noreferrer">
                  View attached media
                </a>
              )}
              <p className="hint">{new Date(report.createdAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Timeline</h3>
        <ul className="timeline-list">
          {incident.timeline.map((event) => (
            <li key={event.id} className="timeline-item">
              <span className="timeline-type">{event.eventType}</span>
              <span className="timeline-time">{new Date(event.createdAt).toLocaleString()}</span>
              <span className="timeline-actor">{event.actorType}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
