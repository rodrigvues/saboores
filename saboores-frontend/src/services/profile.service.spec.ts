import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { http } from './http';
import {
  getMyProfile,
  getPublicProfile,
  updateMyProfile,
} from './profile.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), patch: vi.fn(), post: vi.fn() },
}));

const mockedHttp = http as unknown as { get: Mock; patch: Mock; post: Mock };

afterEach(() => {
  vi.clearAllMocks();
});

describe('profile.service', () => {
  it('getMyProfile -> GET /profile/me', async () => {
    mockedHttp.get.mockResolvedValue({ data: { id: 'me' } });
    await getMyProfile();
    expect(mockedHttp.get).toHaveBeenCalledWith('/profile/me');
  });

  it('updateMyProfile -> PATCH /profile/me', async () => {
    mockedHttp.patch.mockResolvedValue({ data: { id: 'me' } });
    await updateMyProfile({ displayName: 'Vivi' });
    expect(mockedHttp.patch).toHaveBeenCalledWith('/profile/me', {
      displayName: 'Vivi',
    });
  });

  it('getPublicProfile -> GET /profile/:id', async () => {
    mockedHttp.get.mockResolvedValue({ data: { id: 'u2' } });
    await getPublicProfile('u2');
    expect(mockedHttp.get).toHaveBeenCalledWith('/profile/u2');
  });
});
