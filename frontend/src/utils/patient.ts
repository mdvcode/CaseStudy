import type { Patient } from "../types/fhir";

/**
 * Formats patient name for display
 * Priority: text > given + family > "Unknown"
 * @param patient - FHIR Patient object
 * @returns Formatted name or "Unknown" if name is missing
 */
export function getPatientDisplayName(patient: Patient): string {
  const n = patient.name?.[0];
  if (!n) return "Unknown";
  if (n.text) return n.text;
  const given = n.given?.join(" ") ?? "";
  const family = n.family ?? "";
  return [given, family].filter(Boolean).join(" ") || "Unknown";
}
