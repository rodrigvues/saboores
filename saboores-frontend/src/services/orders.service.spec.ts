import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';
import { http } from './http';
import {
  cancelOrder,
  confirmPayment,
  createOrder,
  listUserOrders,
} from './orders.service';

vi.mock('./http', () => ({
  http: { post: vi.fn(), get: vi.fn(), patch: vi.fn() },
}));

const mockedHttp = http as unknown as { post: Mock; get: Mock; patch: Mock };

afterEach(() => {
  vi.clearAllMocks();
});

describe('orders.service', () => {
  it('createOrder envia POST /orders com o payload (sem userId)', async () => {
    mockedHttp.post.mockResolvedValue({ data: { id: 'ord_1' } });
    const payload = {
      eventId: 'e1',
      items: [{ itemId: 'i1', quantity: 2 }],
    };

    const result = await createOrder(payload);

    expect(mockedHttp.post).toHaveBeenCalledWith('/orders', payload);
    expect(result).toEqual({ id: 'ord_1' });
  });

  it('listUserOrders envia GET /orders sem params (usuário vem do token)', async () => {
    mockedHttp.get.mockResolvedValue({ data: [] });

    await listUserOrders();

    expect(mockedHttp.get).toHaveBeenCalledWith('/orders');
  });

  it('cancelOrder envia PATCH /orders/:id/cancel sem body', async () => {
    mockedHttp.patch.mockResolvedValue({ data: { id: 'ord_1', status: 'CANCELLED' } });

    await cancelOrder('ord_1');

    expect(mockedHttp.patch).toHaveBeenCalledWith('/orders/ord_1/cancel');
  });

  it('confirmPayment envia PATCH /orders/:id/confirm-payment sem body', async () => {
    mockedHttp.patch.mockResolvedValue({ data: { id: 'ord_1', status: 'CONFIRMED' } });

    await confirmPayment('ord_1');

    expect(mockedHttp.patch).toHaveBeenCalledWith('/orders/ord_1/confirm-payment');
  });
});
