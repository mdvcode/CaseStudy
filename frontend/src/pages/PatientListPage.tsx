import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { searchPatients, fetchPatientsByUrl } from "../api/patients";
import { getPatientDisplayName } from "../utils/patient";
import type { Patient, Bundle } from "../types/fhir";

/**
 * Extracts link URL from Bundle by relation type
 * @param bundle - FHIR Bundle with patients
 * @param relation - Link type: "next", "previous", "self"
 * @returns Link URL or null if not found
 */
function getLinkUrl(bundle: Bundle<Patient>, relation: string): string | null {
  return bundle.link?.find((l) => l.relation === relation)?.url ?? null;
}

/** Number of patients per page */
const PAGE_SIZE = 20;

/**
 * Patient list page with pagination
 * Loads patients from FHIR API and displays them as a list
 */
export default function PatientListPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bundle, setBundle] = useState<Bundle<Patient> | null>(null);
  const [page, setPage] = useState(1);

  const patients = bundle?.entry?.map((e) => e.resource).filter(Boolean) ?? [];
  const nextUrl = bundle ? getLinkUrl(bundle, "next") : null;
  const prevUrl = bundle ? getLinkUrl(bundle, "previous") : null;
  const total = bundle?.total;
  const totalPages = total !== undefined ? Math.ceil(total / PAGE_SIZE) : null;

  /**
   * Loads patient Bundle and updates state
   * @param fetchFn - Function to fetch data
   */
  const loadBundle = useCallback(async (fetchFn: () => Promise<Bundle<Patient>>) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFn();
      setBundle(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load patients");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load first page on component mount
  useEffect(() => {
    loadBundle(() => searchPatients(PAGE_SIZE));
  }, [loadBundle]);

  /** Navigate to next page */
  const handleNext = () => {
    if (nextUrl && !loading) {
      loadBundle(() => fetchPatientsByUrl(nextUrl));
      setPage((p) => p + 1);
    }
  };

  /** Navigate to previous page */
  const handlePrev = () => {
    if (prevUrl && !loading) {
      loadBundle(() => fetchPatientsByUrl(prevUrl));
      setPage((p) => p - 1);
    }
  };

  return (
    <div>
      <h2 className="page-title">Patients</h2>

      {loading && <p className="loading">Loading...</p>}

      {error && <div className="error">{error}</div>}

      {!loading && !error && (
        <>
          {total !== undefined && (
            <p className="total-count">Total: {total} patients</p>
          )}

          <ul className="patient-list">
            {patients.map((p) => (
              <li key={p.id} className="patient-item">
                <Link to={`/patients/${p.id}`}>{getPatientDisplayName(p)}</Link>
              </li>
            ))}
          </ul>

          {patients.length === 0 && <p className="empty">No patients found.</p>}

          <div className="pagination">
            <button onClick={handlePrev} disabled={!prevUrl || loading}>
              Previous
            </button>
            <span className="page-info">
              Page {page}{totalPages !== null ? ` / ${totalPages}` : ""}
            </span>
            <button onClick={handleNext} disabled={!nextUrl || loading}>
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

