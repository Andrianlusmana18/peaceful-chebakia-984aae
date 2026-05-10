export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

const API_BASE_URL_ENV =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/$/, "") ?? "";

function resolveApiBaseUrl() {
  if (API_BASE_URL_ENV) return API_BASE_URL_ENV;
  if (typeof window !== "undefined") return `${window.location.origin}/api`;
  return "/api";
}

export function getApiBaseUrl() {
  return resolveApiBaseUrl();
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  token?: string;
};

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, token, ...rest } = options;
  const requestUrl = `${resolveApiBaseUrl()}${endpoint}`;

  const authToken =
    token ?? (typeof window !== "undefined" ? localStorage.getItem("admin_token") : null);
  const response = await fetch(requestUrl, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof (payload as { message?: unknown }).message === "string"
        ? (payload as { message: string }).message
        : `Request gagal (${response.status})`;
    throw new ApiError(message, response.status, payload);
  }

  return payload as T;
}
