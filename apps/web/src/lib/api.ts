const BASE = '/api/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export interface ApiInit extends RequestInit {
  /** Do not try a silent token refresh when this request gets a 401. */
  skipRefresh?: boolean;
}

function csrfToken(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(/(?:^|; )csrf_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

/** True when the browser holds the csrf cookie, which only exists while someone is signed in. */
export function hasSessionHint(): boolean {
  return csrfToken() !== undefined;
}

function headersFor(method: string, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (method !== 'GET' && method !== 'HEAD') {
    const token = csrfToken();
    if (token) headers.set('X-CSRF-Token', token);
  }
  return headers;
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const method = (init.method ?? 'GET').toUpperCase();
  return fetch(`${BASE}${path}`, {
    ...init,
    method,
    credentials: 'include',
    headers: headersFor(method, init.headers),
  });
}

let refreshInFlight: Promise<boolean> | null = null;

/** Asks the API for a fresh access token. One call at a time, shared by every waiting request. */
function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = send('/auth/refresh', { method: 'POST' })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/** Same-origin fetch with cookies, CSRF header, standard errors, and one silent refresh on 401. */
export async function api<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { skipRefresh, ...fetchInit } = init;
  let res = await send(path, fetchInit);

  if (res.status === 401 && !skipRefresh && !path.startsWith('/auth/')) {
    if (await refreshSession()) res = await send(path, fetchInit);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const err = body?.error;
    throw new ApiError(res.status, err?.code ?? 'ERROR', err?.message ?? res.statusText, err?.details);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
