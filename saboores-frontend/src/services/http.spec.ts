import { beforeEach, describe, expect, it } from 'vitest';
import { AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import {
  attachAuthHeader,
  isAuthEndpoint,
  setAccessToken,
  shouldAttemptRefresh,
} from './http';

function makeConfig(): InternalAxiosRequestConfig {
  return { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
}

beforeEach(() => {
  setAccessToken(null);
});

describe('attachAuthHeader', () => {
  it('anexa o Bearer quando há access token em memória', () => {
    setAccessToken('tok123');
    const config = attachAuthHeader(makeConfig());
    expect(config.headers.Authorization).toBe('Bearer tok123');
  });

  it('não anexa header quando não há token', () => {
    const config = attachAuthHeader(makeConfig());
    expect(config.headers.Authorization).toBeUndefined();
  });
});

describe('shouldAttemptRefresh', () => {
  it('verdadeiro em 401 de rota protegida ainda não repetida', () => {
    expect(shouldAttemptRefresh(401, '/orders', false)).toBe(true);
  });

  it('falso se a request já foi repetida (evita loop)', () => {
    expect(shouldAttemptRefresh(401, '/orders', true)).toBe(false);
  });

  it('falso para endpoints de auth (login/refresh)', () => {
    expect(shouldAttemptRefresh(401, '/auth/login', false)).toBe(false);
    expect(shouldAttemptRefresh(401, '/auth/refresh', false)).toBe(false);
  });

  it('falso para status diferente de 401', () => {
    expect(shouldAttemptRefresh(403, '/orders', false)).toBe(false);
  });
});

describe('isAuthEndpoint', () => {
  it('reconhece os endpoints de auth (inclusive sob /api)', () => {
    expect(isAuthEndpoint('/auth/login')).toBe(true);
    expect(isAuthEndpoint('/api/auth/refresh')).toBe(true);
    expect(isAuthEndpoint('/orders')).toBe(false);
  });
});
