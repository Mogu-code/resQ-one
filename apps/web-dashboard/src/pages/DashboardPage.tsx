import { Link } from "react-router-dom";
import { useLiveIncidents } from "../hooks/useLiveIncidents";
import { IncidentDto } from "@disaster-platform/shared-types";

function severityClass(severity: IncidentDto["severity"]): string {
  switch (severity) {
    case "CRITICAL":
      return "badge badge-critical";
    case "SEVERE":
      return "badge badge-severe";
    case "MODERATE":
      return "badge badge-moderate";
    case "MINOR":
      return "badge badge-minor";
    default:
      return "badge badge-unset";
  }
}

export function DashboardPage() {
  const { incidents, loading, error, refresh } = useLiveIncidents();

  return (
    <div className="page">
      <div className="page-header">
        <h1>Live Incident Board</h1>
        <button onClick={() => void refresh()} className="secondary-button">
          Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && <p>Loading incidents...</p>}

      {!loading && incidents.length === 0 && (
        <p className="empty-state">No incidents reported yet. Submit a report to get started.</p>
      )}

      <div className="incident-list">
        {incidents.map((incident) => (
          <Link to={`/incidents/${incident.id}`} key={incident.id} className="incident-card">
            <div className="incident-card-top">
              <span className={severityClass(incident.severity)}>{incident.severity ?? "UNASSESSED"}</span>
              <span className="incident-status">{incident.status.replace(/_/g, " ")}</span>
            </div>
            <h3>{incident.disasterType.replace(/_/g, " ")}</h3>
            <p className="incident-address">{incident.address ?? `${incident.location.lat.toFixed(4)}, ${incident.location.lng.toFixed(4)}`}</p>
            <div className="incident-card-footer">
              <span>{incident.reportCount} report(s)</span>
              <span>{new Date(incident.createdAt).toLocaleString()}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
