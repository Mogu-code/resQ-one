import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DisasterType } from "@disaster-platform/shared-types";
import { submitReportRequest } from "../api/reports.api";

const DISASTER_TYPES: DisasterType[] = [
  "FLOOD",
  "FIRE",
  "EARTHQUAKE",
  "LANDSLIDE",
  "BUILDING_COLLAPSE",
  "CYCLONE",
  "OTHER",
];

export function NewReportPage() {
  const navigate = useNavigate();
  const [disasterType, setDisasterType] = useState<DisasterType>("FLOOD");
  const [rawDescription, setRawDescription] = useState("");
  const [gpsLat, setGpsLat] = useState("");
  const [gpsLng, setGpsLng] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not available in this browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLat(String(position.coords.latitude));
        setGpsLng(String(position.coords.longitude));
      },
      () => setError("Could not retrieve current location — enter coordinates manually")
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const lat = Number(gpsLat);
    const lng = Number(gpsLng);

    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setError("Valid GPS latitude and longitude are required");
      return;
    }

    setSubmitting(true);
    try {
      await submitReportRequest({
        disasterType,
        rawDescription,
        gpsLat: lat,
        gpsLng: lng,
        file,
      });
      setSuccess(true);
      setTimeout(() => navigate("/"), 1200);
    } catch {
      setError("Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <h1>Submit an incident report</h1>
      <form className="report-form" onSubmit={handleSubmit}>
        {error && <div className="error-banner">{error}</div>}
        {success && <div className="success-banner">Report submitted successfully. Redirecting...</div>}

        <label>
          Disaster type
          <select value={disasterType} onChange={(e) => setDisasterType(e.target.value as DisasterType)}>
            {DISASTER_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>

        <label>
          Description
          <textarea
            value={rawDescription}
            onChange={(e) => setRawDescription(e.target.value)}
            required
            minLength={3}
            rows={4}
            placeholder="Describe what you're seeing — location details, number of people affected, visible damage..."
          />
        </label>

        <div className="location-row">
          <label>
            Latitude
            <input type="text" value={gpsLat} onChange={(e) => setGpsLat(e.target.value)} required />
          </label>
          <label>
            Longitude
            <input type="text" value={gpsLng} onChange={(e) => setGpsLng(e.target.value)} required />
          </label>
          <button type="button" className="secondary-button" onClick={handleUseCurrentLocation}>
            Use current location
          </button>
        </div>

        <label>
          Photo or video (optional)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </div>
  );
}
