/**
 * Human name in FHIR format
 * @see https://www.hl7.org/fhir/datatypes.html#HumanName
 */
export type HumanName = {
  /** Usage type: official, temp, nickname, etc. */
  use?: string;
  /** Family name (surname) */
  family?: string;
  /** Given names (array) */
  given?: string[];
  /** Full name as text */
  text?: string;
};

/**
 * Address in FHIR format
 * @see https://www.hl7.org/fhir/datatypes.html#Address
 */
export type Address = {
  /** Usage type: home, work, temp, etc. */
  use?: string;
  /** Address type: postal, physical, both */
  type?: string;
  /** Full address as text */
  text?: string;
  /** Street address lines */
  line?: string[];
  /** City */
  city?: string;
  /** State or region */
  state?: string;
  /** Postal code */
  postalCode?: string;
  /** Country */
  country?: string;
};

/**
 * FHIR Patient resource
 * @see https://www.hl7.org/fhir/patient.html
 */
export type Patient = {
  resourceType: "Patient";
  /** Unique identifier */
  id: string;
  /** Patient names */
  name?: HumanName[];
  /** Gender */
  gender?: "male" | "female" | "other" | "unknown" | string;
  /** Birth date (YYYY-MM-DD) */
  birthDate?: string;
  /** Patient addresses */
  address?: Address[];
};

/**
 * Bundle entry
 * @template T - Resource type
 */
export type BundleEntry<T> = {
  /** Resource */
  resource: T;
};

/**
 * Bundle link for pagination
 */
export type BundleLink = {
  /** Link type: self, next, previous */
  relation: string;
  /** Link URL */
  url: string;
};

/**
 * FHIR Bundle - container for resource collection
 * @template T - Type of resources in collection
 * @see https://www.hl7.org/fhir/bundle.html
 */
export type Bundle<T> = {
  resourceType: "Bundle";
  /** Bundle type: searchset, collection, etc. */
  type?: string;
  /** Total number of resources */
  total?: number;
  /** Pagination links */
  link?: BundleLink[];
  /** Resource array */
  entry?: BundleEntry<T>[];
};
