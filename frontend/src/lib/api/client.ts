import { API_URL } from "$lib/config";
import type { ApiErrorResponse, ApiResponse } from "$lib/types/api";

export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers);
  // Num FormData é o browser que define o Content-Type
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}/api/v1${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const text = await response.text();
  let payload: ApiResponse<T> | ApiErrorResponse | null = null;
  if (text) {
    try {
      payload = JSON.parse(text) as ApiResponse<T> | ApiErrorResponse;
    } catch {
      payload = null;
    }
  }

  if (!response.ok || !payload || "error" in payload) {
    const err = payload && "error" in payload ? payload.error : undefined;
    throw new ApiClientError(
      response.status,
      err?.code ?? "REQUEST_FAILED",
      err?.message ?? `Pedido falhou com estado ${response.status}`,
      err?.details
    );
  }

  return payload;
}
