import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPatientById } from "../api/patients";
import { getPatientDisplayName } from "../utils/patient";
import type { Patient } from "../types/fhir";

/**
 * Formats patient address to string
 * @param a - FHIR Address object
 * @returns Formatted address
 */
function formatAddress(a: NonNullable<Patient["address"]>[number]): string {
  if (a.text) return a.text;
  const line = a.line?.join(", ");
  return [line, a.postalCode, a.city, a.state, a.country]
    .filter(Boolean)
    .join(" ");
}

/**
 * Patient detail page
 * Loads and displays patient data by ID from URL
 */
export default function PatientDetailPage() {
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);

  // Load patient data when ID changes
  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    getPatientById(id)
      .then((data) => {
        if (cancelled) return;
        setPatient(data);
      })
      .catch((e: any) => {
        if (cancelled) return;
        setError(e?.message ?? "Failed to load patient");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    // Cancel request on unmount or ID change
    return () => {
      cancelled = true;
    };
  }, [id]);

  const addresses = (patient?.address ?? []).map(formatAddress).filter(Boolean);

  return (
    <div>
      <Link to="/" className="back-link">
        &larr; Back to list
      </Link>

      <h2 className="page-title">Patient Details</h2>

      {!id && <p className="empty">No patient ID in URL.</p>}

      {loading && <p className="loading">Loading...</p>}

      {error && <div className="error">{error}</div>}

      {!loading && !error && patient && (
        <div className="card patient-detail">
          <div className="detail-row">
            <span className="detail-label">Name</span>
            <span className="detail-value">{getPatientDisplayName(patient)}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Gender</span>
            <span className="detail-value">{patient.gender ?? "—"}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Birth Date</span>
            <span className="detail-value">{patient.birthDate ?? "—"}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Address</span>
            <span className="detail-value">
              {addresses.length === 0 ? (
                "—"
              ) : (
                <ul className="address-list">
                  {addresses.map((addr, idx) => (
                    <li key={idx}>{addr}</li>
                  ))}
                </ul>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
