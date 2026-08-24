import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { SessionProvider } from './SessionProvider';
import { useSession } from './session-context';

vi.mock('../services/auth.service', () => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  refresh: vi.fn(),
  setAuthFailureHandler: vi.fn(),
}));

import { login, logout, refresh, register } from '../services/auth.service';

const mockLogin = login as unknown as Mock;
const mockRegister = register as unknown as Mock;
const mockLogout = logout as unknown as Mock;
const mockRefresh = refresh as unknown as Mock;

function userDto(role: 'USER' | 'ADMIN') {
  return {
    id: role === 'ADMIN' ? 'a1' : 'u1',
    name: 'Vitor',
    surname: 'Rodrigues',
    fullName: 'Vitor Rodrigues',
    email: 'vitor@example.com',
    role,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

async function setup() {
  const view = renderHook(() => useSession(), { wrapper: SessionProvider });
  await waitFor(() => expect(view.result.current.isBootstrapping).toBe(false));
  return view;
}

describe('SessionProvider', () => {
  it('boot: restaura sessão admin via silent refresh', async () => {
    mockRefresh.mockResolvedValue({ accessToken: 't', user: userDto('ADMIN') });
    const { result } = await setup();
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isAdmin).toBe(true);
  });

  it('boot: sem cookie válido → sem sessão', async () => {
    mockRefresh.mockRejectedValue(new Error('401'));
    const { result } = await setup();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin).toBe(false);
  });

  it('login define o usuário (USER não é admin)', async () => {
    mockRefresh.mockRejectedValue(new Error('401'));
    mockLogin.mockResolvedValue({ accessToken: 't', user: userDto('USER') });
    const { result } = await setup();

    await act(async () => {
      await result.current.login({ email: 'vitor@example.com', password: 'senha12345' });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isAdmin).toBe(false);
    expect(mockLogin).toHaveBeenCalledTimes(1);
  });

  it('register define o usuário', async () => {
    mockRefresh.mockRejectedValue(new Error('401'));
    mockRegister.mockResolvedValue({ accessToken: 't', user: userDto('USER') });
    const { result } = await setup();

    await act(async () => {
      await result.current.register({
        name: 'Ana',
        surname: 'Silva',
        email: 'ana@example.com',
        password: 'senha12345',
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(mockRegister).toHaveBeenCalledTimes(1);
  });

  it('logout limpa a sessão', async () => {
    mockRefresh.mockResolvedValue({ accessToken: 't', user: userDto('USER') });
    mockLogout.mockResolvedValue(undefined);
    const { result } = await setup();
    expect(result.current.isAuthenticated).toBe(true);

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
