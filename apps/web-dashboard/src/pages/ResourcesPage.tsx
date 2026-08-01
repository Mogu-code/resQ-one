import { useEffect, useState, useCallback } from "react";
import { ResourceDto, ResourceStatus } from "@disaster-platform/shared-types";
import { listResourcesRequest, updateResourceRequest } from "../api/resources.api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { SocketEvent } from "@disaster-platform/shared-types";

const STATUS_OPTIONS: ResourceStatus[] = ["AVAILABLE", "EN_ROUTE", "ON_SCENE", "UNAVAILABLE"];

const OPERATOR_ROLES = new Set(["OPERATOR", "FIELD_RESPONDER", "AGENCY_ADMIN", "SYSTEM_ADMIN"]);

function statusClass(status: ResourceStatus): string {
  switch (status) {
    case "AVAILABLE":
      return "badge badge-available";
    case "EN_ROUTE":
      return "badge badge-en-route";
    case "ON_SCENE":
      return "badge badge-on-scene";
    default:
      return "badge badge-unavailable";
  }
}

/**
 * Live Resource Ledger view. Shows every unit's current status and how long
 * ago it was last updated — surfacing staleness explicitly is the core
 * design principle from the platform's operational analysis: a status alone
 * ("in progress") is much less useful than a status plus its age.
 */
export function ResourcesPage() {
  const { user } = useAuth();
  const socket = useSocket();
  const [resources, setResources] = useState<ResourceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listResourcesRequest();
      setResources(data);
      setError(null);
    } catch {
      setError("Failed to load resources");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;

    const handleUpdated = (payload: { resource: ResourceDto }) => {
      setResources((current) => {
        const idx = current.findIndex((r) => r.id === payload.resource.id);
        if (idx === -1) return [payload.resource, ...current];
        const next = [...current];
        next[idx] = payload.resource;
        return next;
      });
    };

    socket.on(SocketEvent.RESOURCE_UPDATED, handleUpdated);
    return () => {
      socket.off(SocketEvent.RESOURCE_UPDATED, handleUpdated);
    };
  }, [socket]);

  const canOperate = user && OPERATOR_ROLES.has(user.role);

  const handleStatusChange = async (id: string, status: ResourceStatus) => {
    await updateResourceRequest(id, { status });
  };

  const minutesSince = (isoDate: string): number => {
    return Math.round((Date.now() - new Date(isoDate).getTime()) / 60000);
  };

  return (
    <div className="page">
      <h1>Resource Ledger</h1>
      {error && <div className="error-banner">{error}</div>}
      {loading && <p>Loading resources...</p>}

      {!loading && resources.length === 0 && <p className="empty-state">No resources registered yet.</p>}

      <table className="resource-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Status</th>
            <th>Last updated</th>
            <th>Location</th>
            {canOperate && <th>Update status</th>}
          </tr>
        </thead>
        <tbody>
          {resources.map((resource) => {
            const staleMinutes = minutesSince(resource.lastUpdatedAt);
            return (
              <tr key={resource.id}>
                <td>{resource.type.replace(/_/g, " ")}</td>
                <td>
                  <span className={statusClass(resource.status)}>{resource.status.replace(/_/g, " ")}</span>
                </td>
                <td className={staleMinutes > 30 ? "stale-warning" : undefined}>
                  {staleMinutes} min ago
                </td>
                <td>
                  {resource.location
                    ? `${resource.location.lat.toFixed(4)}, ${resource.location.lng.toFixed(4)}`
                    : "Unknown"}
                </td>
                {canOperate && (
                  <td>
                    <select
                      value={resource.status}
                      onChange={(e) => void handleStatusChange(resource.id, e.target.value as ResourceStatus)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
