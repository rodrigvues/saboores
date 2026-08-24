import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '../config/env';
import type { ApiErrorBody, AuthResponse } from '../types/api';
import { createSingleFlight } from '../utils/singleFlight';

/** Erro normalizado da API — sempre carrega uma `message` amigável. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const http = axios.create({
  baseURL: env.apiUrl,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true, // envia o refresh cookie (mesma origem via proxy)
  timeout: 15_000,
});

// ── Access token em memória (nunca no disco) ─────────────────
let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken(): string | null {
  return accessToken;
}

// ── Handler de falha de auth (injetado pelo SessionProvider) ──
let authFailureHandler: (() => void) | null = null;
export function setAuthFailureHandler(handler: (() => void) | null) {
  authFailureHandler = handler;
}

function fallbackMessageFor(status: number): string {
  switch (status) {
    case 0:
      return 'Sem conexão com o servidor. Verifique sua internet e tente de novo.';
    case 401:
      return 'Sua sessão expirou. Entre novamente para continuar.';
    case 403:
      return 'Você não tem permissão para fazer isso.';
    case 404:
      return 'Não encontramos o que você procurava.';
    case 408:
      return 'A conexão demorou demais. Tente novamente.';
    case 429:
      return 'Você fez isso rápido demais. Espere um instante e tente de novo.';
    case 500:
      return 'Tivemos um problema por aqui. Tente novamente em instantes.';
    default:
      return 'Algo deu errado. Tente novamente.';
  }
}

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

export function isAuthEndpoint(url: string): boolean {
  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

/** Decide se um erro deve disparar uma tentativa de refresh + retry. */
export function shouldAttemptRefresh(
  status: number,
  url: string,
  alreadyRetried: boolean,
): boolean {
  return status === 401 && !alreadyRetried && !isAuthEndpoint(url);
}

export function attachAuthHeader(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
}

// Refresh via axios "cru" (sem os interceptors do `http`) para não recursar.
// Single-flight: chamadas concorrentes compartilham a mesma renovação.
async function requestRefresh(): Promise<AuthResponse> {
  const { data } = await axios.post<AuthResponse>(
    `${env.apiUrl}/auth/refresh`,
    null,
    { withCredentials: true },
  );
  setAccessToken(data.accessToken);
  return data;
}

export const refreshSession = createSingleFlight(requestRefresh);

http.interceptors.request.use(attachAuthHeader);

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status ?? 0;
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const url = original?.url ?? '';

    if (original && shouldAttemptRefresh(status, url, original._retry ?? false)) {
      original._retry = true;
      try {
        const { accessToken: newToken } = await refreshSession();
        original.headers.Authorization = `Bearer ${newToken}`;
        return http(original);
      } catch {
        setAccessToken(null);
        authFailureHandler?.();
        return Promise.reject(
          new ApiError('Sua sessão expirou. Entre novamente.', 401),
        );
      }
    }

    const message = error.response?.data?.message ?? fallbackMessageFor(status);
    return Promise.reject(new ApiError(message, status));
  },
);
