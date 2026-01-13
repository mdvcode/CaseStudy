import { request, requestByUrl } from "./fhirClient";
import type { Bundle, Patient } from "../types/fhir";

/**
 * Search patients with pagination
 * @param count - Number of patients per page (default 20)
 * @returns Bundle with patient array and next/previous page links
 */
export async function searchPatients(count = 20): Promise<Bundle<Patient>> {
  return request<Bundle<Patient>>(`/Patient?_count=${count}`);
}

/**
 * Fetch patients page by URL (for pagination)
 * @param url - Next/previous page URL from Bundle.link
 * @returns Bundle with patient array
 */
export async function fetchPatientsByUrl(url: string): Promise<Bundle<Patient>> {
  return requestByUrl<Bundle<Patient>>(url);
}

/**
 * Get patient by ID
 * @param id - Unique patient identifier
 * @returns Patient data
 */
export function getPatientById(id: string): Promise<Patient> {
  return request<Patient>(`/Patient/${id}`);
}
