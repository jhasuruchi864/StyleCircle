import { Platform } from 'react-native';
import type { TokenResponse } from '@/packages/shared/src/types/auth';
import {
  clearTokens,
  loadTokens,
  saveTokens,
} from '@/utils/tokenStorage';

const DEFAULT_API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8000/api/v1',
  default: 'http://localhost:8000/api/v1',
});

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (typeof record.detail === 'string' && record.detail.trim()) {
      return record.detail;
    }
    if (Array.isArray(record.detail) && record.detail.length > 0) {
      const first = record.detail[0] as Record<string, unknown>;
      if (first && typeof first.msg === 'string') {
        return first.msg.replace(/^Value error,\s*/i, '');
      }
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
  }
  return fallback;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const stored = await loadTokens();
    if (!stored?.refreshToken) {
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refresh_token: stored.refreshToken,
          device_info: `${Platform.OS}-app`,
        }),
      });

      if (!response.ok) {
        await clearTokens();
        return null;
      }

      const data = (await response.json()) as TokenResponse;
      await saveTokens({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      });
      return data.access_token;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  authenticated?: boolean;
  retryOnUnauthorized?: boolean;
}

/**
 * Typed HTTP client for STYLECIRCLE FastAPI backend with automatic JWT refresh.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    authenticated = false,
    retryOnUnauthorized = true,
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    const tokens = await loadTokens();
    if (tokens?.accessToken) {
      headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      `Unable to reach STYLECIRCLE server at ${API_BASE_URL}. Please ensure the FastAPI backend is running.`,
    );
  }

  if (response.status === 401 && authenticated && retryOnUnauthorized) {
    const freshAccessToken = await refreshAccessToken();
    if (freshAccessToken) {
      return apiRequest<T>(path, {
        ...options,
        retryOnUnauthorized: false,
      });
    }
  }

  const parsed = await parseJsonSafe(response);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      extractErrorMessage(
        parsed,
        `Request failed with status ${response.status}.`,
      ),
    );
  }

  return parsed as T;
}
