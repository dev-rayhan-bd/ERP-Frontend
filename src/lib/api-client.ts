export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: ApiMeta;
  data: T;
}

const ACCESS_TOKEN_KEY = 'rg_access_token';
const REFRESH_TOKEN_KEY = 'rg_refresh_token';
const USER_STORAGE_KEY = 'rg_user';

export function getStoredAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAuthSession(tokens: {
  accessToken?: string;
  refreshToken?: string;
  user?: unknown;
}): void {
  if (typeof window === 'undefined') return;
  if (tokens.accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  if (tokens.refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  if (tokens.user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(tokens.user));
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshToken(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!refreshPromise) {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    })
      .then(async (res) => {
        if (!res.ok) return false;
        const json = (await res.json()) as ApiResponse<{
          accessToken?: string;
          refreshToken?: string;
          user?: unknown;
        }>;
        if (json?.data?.accessToken) {
          setAuthSession(json.data);
          return true;
        }
        return false;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export class ApiClientError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit & { skipAuthRedirect?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { skipAuthRedirect, headers, ...rest } = options;

  const makeHeaders = (isFormData = false) => {
    const token = getStoredAccessToken();
    return {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    };
  };

  const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData;

  let res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    credentials: 'include',
    headers: makeHeaders(isFormData),
  });

  if (res.status === 401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh-token')) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      res = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        credentials: 'include',
        headers: makeHeaders(isFormData),
      });
    } else if (!skipAuthRedirect && typeof window !== 'undefined' && window.location.pathname !== '/login') {
      clearAuthSession();
      window.location.replace('/login');
    }
  }

  const json = (await res.json().catch(() => ({
    success: false,
    statusCode: res.status,
    message: res.statusText || 'Request failed',
    data: null,
  }))) as ApiResponse<T>;

  if (!res.ok) {
    throw new ApiClientError(res.status, json.message || 'API request failed');
  }

  return json;
}

export const api = {
  get: <T = unknown>(path: string, opts?: RequestInit & { skipAuthRedirect?: boolean }) =>
    apiRequest<T>(path, { method: 'GET', ...opts }),
  post: <T = unknown>(
    path: string,
    body?: unknown,
    opts?: RequestInit & { skipAuthRedirect?: boolean; idempotencyKey?: string }
  ) =>
    apiRequest<T>(path, {
      method: 'POST',
      body: JSON.stringify(body ?? {}),
      ...opts,
      headers: {
        ...(opts?.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
        ...(opts?.headers || {}),
      },
    }),
  patch: <T = unknown>(
    path: string,
    body?: unknown,
    opts?: RequestInit & { skipAuthRedirect?: boolean; idempotencyKey?: string }
  ) =>
    apiRequest<T>(path, {
      method: 'PATCH',
      body: JSON.stringify(body ?? {}),
      ...opts,
      headers: {
        ...(opts?.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
        ...(opts?.headers || {}),
      },
    }),
  delete: <T = unknown>(path: string, opts?: RequestInit & { skipAuthRedirect?: boolean }) =>
    apiRequest<T>(path, { method: 'DELETE', ...opts }),
  uploadMultipart: <T = unknown>(
    path: string,
    file: File | null,
    data: Record<string, unknown>,
    idempotencyKey?: string
  ) => {
    const formData = new FormData();
    if (file) formData.append('image', file);
    formData.append('data', JSON.stringify(data));
    return apiRequest<T>(path, {
      method: 'POST',
      body: formData,
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },
};
