import { AuthResponse, ProblemDetails } from '@/types/api';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:7112/api/v1';

const ACCESS_TOKEN_KEY = 'ozen_next_access_token';
const REFRESH_TOKEN_KEY = 'ozen_next_refresh_token';
const USER_KEY = 'ozen_next_user';
export const SESSION_COOKIE_NAME = 'ozen_auth_session';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly title: string,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const tokenStorage = {
  getAccessToken: (): string | null =>
    typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null,

  getRefreshToken: (): string | null =>
    typeof window !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null,

  saveSession: (auth: AuthResponse): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACCESS_TOKEN_KEY, auth.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, auth.refreshToken);
    localStorage.setItem(
      USER_KEY,
      JSON.stringify({
        userId: auth.userId,
        email: auth.email,
        fullName: auth.fullName,
        roles: auth.roles
      })
    );
    document.cookie = `${SESSION_COOKIE_NAME}=1; path=/; max-age=604800; SameSite=Lax`;
  },

  clearSession: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  },

  getUser: <T>() => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }
};

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });

    if (!res.ok) {
      tokenStorage.clearSession();
      return null;
    }

    const data = (await res.json()) as AuthResponse;
    tokenStorage.saveSession(data);
    return data.accessToken;
  } catch {
    tokenStorage.clearSession();
    return null;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  try {
    const problem = (await response.json()) as ProblemDetails;
    let message = problem.detail || response.statusText || 'Request failed.';
    if (problem.errors) {
      const first = Object.values(problem.errors)[0];
      if (first?.length) message = first[0];
    }
    return new ApiError(response.status, problem.title || `Error (${response.status})`, message);
  } catch {
    return new ApiError(response.status, `Error (${response.status})`, response.statusText || 'Request failed.');
  }
}

/**
 * Centralized fetch interceptor:
 * 1. Injects Bearer JWT token.
 * 2. On 401, executes a single-flight refresh token rotation and retries once.
 * 3. Normalizes RFC 7807 ProblemDetails into ApiError.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retryOnUnauthorized = true
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const token = tokenStorage.getAccessToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (
    response.status === 401 &&
    retryOnUnauthorized &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/register') &&
    !path.startsWith('/auth/refresh')
  ) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const newToken = await refreshPromise;
    if (newToken) {
      return apiRequest<T>(path, options, false);
    }

    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new ApiError(401, 'Unauthorized', 'Session expired. Please sign in again.');
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
