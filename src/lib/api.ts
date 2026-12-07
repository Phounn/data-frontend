export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public requestId?: string
  ) {
    super(message)
  }
}

// Empty in dev (Vite proxies /api); the full API origin in production.
const BASE = import.meta.env.VITE_API_URL ?? ""

/** Calls the backend and unwraps `{ data }`. Throws ApiError on non-2xx. */
export async function api<T = undefined>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    method: init.method ?? "GET",
    credentials: "include",
    headers: init.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  })
  if (res.status === 204) return undefined as T
  const json = (await res.json().catch(() => null)) as
    | { data?: T; error?: { code: string; message: string; requestId?: string } }
    | null
  if (!res.ok) {
    const e = json?.error
    // Session ended or expired: go to login (a failed login attempt is also 401, so skip it).
    if (res.status === 401 && path !== "/auth/login" && location.pathname !== "/login") {
      location.assign("/login")
    }
    throw new ApiError(res.status, e?.code ?? "unknown", e?.message ?? "Request failed", e?.requestId)
  }
  return json?.data as T
}
