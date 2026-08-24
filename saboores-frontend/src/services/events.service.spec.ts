import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { http } from './http';
import {
  getEvent,
  getEventOrders,
  getEventSummary,
  listEvents,
} from './events.service';

vi.mock('./http', () => ({
  http: { get: vi.fn() },
}));

const mockedHttp = http as unknown as { get: Mock };

afterEach(() => {
  vi.clearAllMocks();
});

describe('events.service', () => {
  it('listEvents -> GET /events', async () => {
    mockedHttp.get.mockResolvedValue({ data: [] });
    await listEvents();
    expect(mockedHttp.get).toHaveBeenCalledWith('/events');
  });

  it('getEvent -> GET /events/:id', async () => {
    mockedHttp.get.mockResolvedValue({ data: { id: 'e1' } });
    await getEvent('e1');
    expect(mockedHttp.get).toHaveBeenCalledWith('/events/e1');
  });

  it('getEventOrders -> GET /events/:id/orders', async () => {
    mockedHttp.get.mockResolvedValue({ data: [] });
    await getEventOrders('e1');
    expect(mockedHttp.get).toHaveBeenCalledWith('/events/e1/orders');
  });

  it('getEventSummary -> GET /events/:id/summary', async () => {
    mockedHttp.get.mockResolvedValue({ data: {} });
    await getEventSummary('e1');
    expect(mockedHttp.get).toHaveBeenCalledWith('/events/e1/summary');
  });
});
