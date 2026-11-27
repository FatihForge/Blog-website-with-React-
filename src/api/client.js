const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

let accessToken = null;
let refreshPromise = null;
let sessionExpiredHandler = null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

export class ApiClientError extends Error {
  constructor(status, message, errors = [], data = null) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = Array.isArray(errors) ? errors : [];
    this.data = data;
  }

  getFieldErrors() {
    const map = {};
    for (const err of this.errors) {
      if (err?.field && !map[err.field]) {
        map[err.field] = err.message;
      }
    }
    return map;
  }
}

function buildUrl(path, params) {
  const baseUrl = `${API_BASE}${path}`;
  if (!params || typeof params !== 'object') return baseUrl;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `${baseUrl}?${qs}` : baseUrl;
}

/**
 * Single-flight refresh token rotation call.
 * Prevents concurrent 401 responses from triggering refresh-token reuse detection on the backend.
 */
export async function refreshSessionToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/auth/refresh-token`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.data?.accessToken) {
        setAccessToken(null);
        if (sessionExpiredHandler && response.status === 401) {
          sessionExpiredHandler();
        }
        return null;
      }

      setAccessToken(payload.data.accessToken);
      return payload.data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

const SKIP_REFRESH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh-token',
  '/api/v1/auth/logout',
];

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    params,
    signal,
    skipAuth = false,
    _retry = false,
  } = options;

  const url = buildUrl(path, params);
  const headers = { ...(options.headers || {}) };

  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const currentToken = getAccessToken();
  if (!skipAuth && currentToken) {
    headers.Authorization = `Bearer ${currentToken}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      credentials: 'include',
      headers,
      signal,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(
      0,
      'Network error — unable to reach the blog server. Please ensure the backend is running on http://localhost:5001.'
    );
  }

  const shouldAttemptRefresh =
    response.status === 401 &&
    !_retry &&
    !skipAuth &&
    Boolean(currentToken) &&
    !SKIP_REFRESH_PATHS.some((prefix) => path.startsWith(prefix));

  if (shouldAttemptRefresh) {
    const newToken = await refreshSessionToken();
    if (newToken) {
      return apiRequest(path, { ...options, _retry: true });
    }
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const fallbackMessages = {
      400: 'Invalid input. Please check the form fields.',
      401: 'Authentication required. Please log in to continue.',
      403: 'You do not have permission to perform this action.',
      404: 'The requested resource was not found.',
      409: 'A record with these details already exists.',
      423: 'Account temporarily locked due to too many failed attempts. Please try again later.',
      429: 'Too many requests. Please wait a moment before trying again.',
    };

    const message =
      payload?.message ||
      fallbackMessages[response.status] ||
      `Request failed (HTTP ${response.status})`;

    throw new ApiClientError(response.status, message, payload?.errors || [], payload);
  }

  return payload;
}
