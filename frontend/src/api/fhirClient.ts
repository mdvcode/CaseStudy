
/** Base URL of the FHIR server */
export const BASE_URL = "https://hapi.fhir.org/baseR4";

/**
 * API request error
 * Contains HTTP status and request URL for debugging
 */
export class ApiError extends Error {
  status?: number;
  url?: string;

  constructor(message: string, opts?: { status?: number; url?: string }) {
    super(message);
    this.name = "ApiError";
    this.status = opts?.status;
    this.url = opts?.url;
  }
}

/**
 * Safely reads JSON from response
 * @param response - HTTP response
 * @returns Parsed JSON or null on error
 */
async function safeReadJson(response: Response): Promise<any | null> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Performs HTTP request to FHIR server
 * @param url - Full request URL
 * @param init - Fetch request options
 * @returns Typed response from server
 * @throws {ApiError} On network error, timeout, or HTTP error
 */
async function doFetch<T>(url: string, init?: RequestInit): Promise<T> {

  // Timeout to prevent it from freezing forever
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/fhir+json",
        ...(init?.headers || {}),
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await safeReadJson(res);

      // If the server returned a FHIR OperationOutcome, let's try to extract the text
      const outcomeText =
        body?.issue?.[0]?.diagnostics ||
        body?.issue?.[0]?.details?.text ||
        body?.error ||
        null;

      throw new ApiError(
        outcomeText || `Request failed (${res.status})`,
        { status: res.status, url }
      );
    }

    // ok -> json
    return (await res.json()) as T;
  } catch (err: any) {
    if (err?.name === "AbortError") {
      throw new ApiError("Request timed out", { url });
    }
    // forward it as is, but guarantee Error
    if (err instanceof ApiError) throw err;
    throw new ApiError(err?.message || "Network error", { url });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Performs FHIR API request by relative path
 * @param path - Request path, e.g. "/Patient?_count=20" or "/Patient/123"
 * @param init - Fetch request options
 * @returns Typed response from server
 */
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  return doFetch<T>(url, init);
}

/**
 * Performs request by full URL (for pagination)
 * @param url - Full URL from link.next/link.previous in Bundle
 * @param init - Fetch request options
 * @returns Typed response from server
 */
export async function requestByUrl<T>(url: string, init?: RequestInit): Promise<T> {
  return doFetch<T>(url, init);
}