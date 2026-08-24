import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { http } from './http';
import { getRanking } from './ranking.service';

vi.mock('./http', () => ({
  http: { get: vi.fn() },
}));

const mockedHttp = http as unknown as { get: Mock };

afterEach(() => {
  vi.clearAllMocks();
});

describe('ranking.service', () => {
  it('getRanking -> GET /ranking', async () => {
    mockedHttp.get.mockResolvedValue({ data: [] });
    await getRanking();
    expect(mockedHttp.get).toHaveBeenCalledWith('/ranking');
  });
});
