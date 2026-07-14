import type { ApiErrorBody } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  statusCode: number;
  errorCode: ApiErrorBody["errorCode"];
  details?: ApiErrorBody["details"];

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.statusCode = body.statusCode;
    this.errorCode = body.errorCode;
    this.details = body.details;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Access token to send as a Bearer header. Cookies are sent automatically via credentials:'include'. */
  accessToken?: string | null;
}

/**
 * Thin fetch wrapper around the TaskFlow API.
 * - Sends/receives httpOnly cookies (credentials: 'include') so it works for browser sessions.
 * - Also supports an explicit Bearer token, useful right after login/refresh before a re-render.
 * - Normalizes error responses into ApiError.
 */
export async function apiFetch<T>(
  path: string,
  { body, accessToken, headers, ...rest }: RequestOptions = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 204 No Content (used by DELETE endpoints)
  if (res.status === 204) {
    return undefined as T;
  }

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      json ?? {
        statusCode: res.status,
        errorCode: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      }
    );
  }

  return json as T;
}

export function buildQuery(params: Record<string, string | number | boolean | undefined>): string;
export function buildQuery(params: object): string;
export function buildQuery(params: any) {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") usp.set(key, String(value));
  });
  const qs = usp.toString();
  return qs ? `?${qs}` : "";
}
