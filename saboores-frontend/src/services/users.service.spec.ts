import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { http } from './http';
import { listUsers, resetUserPassword, setUserStatus } from './users.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

const mockedHttp = http as unknown as { get: Mock; post: Mock; patch: Mock };

afterEach(() => {
  vi.clearAllMocks();
});

describe('users.service', () => {
  it('listUsers -> GET /users com params', async () => {
    mockedHttp.get.mockResolvedValue({ data: { data: [], total: 0 } });
    await listUsers({ search: 'ana', page: 2, pageSize: 20 });
    expect(mockedHttp.get).toHaveBeenCalledWith('/users', {
      params: { search: 'ana', page: 2, pageSize: 20 },
    });
  });

  it('resetUserPassword -> POST /users/:id/reset-password', async () => {
    mockedHttp.post.mockResolvedValue({ data: undefined });
    await resetUserPassword('u1', 'novaSenha123');
    expect(mockedHttp.post).toHaveBeenCalledWith('/users/u1/reset-password', {
      newPassword: 'novaSenha123',
    });
  });

  it('setUserStatus -> PATCH /users/:id/status', async () => {
    mockedHttp.patch.mockResolvedValue({ data: undefined });
    await setUserStatus('u1', false);
    expect(mockedHttp.patch).toHaveBeenCalledWith('/users/u1/status', {
      active: false,
    });
  });
});
