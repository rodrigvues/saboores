import { describe, expect, it } from 'vitest';
import { eventStatusMeta, orderStatusMeta, paymentStatusMeta } from './status';

describe('status metadata', () => {
  it('mapeia status de rodada', () => {
    expect(eventStatusMeta('OPEN').label).toBe('Aberta');
    expect(eventStatusMeta('CLOSED').label).toBe('Encerrada');
    expect(eventStatusMeta('DRAFT').label).toBe('Rascunho');
  });

  it('mapeia status de pedido', () => {
    expect(orderStatusMeta('PENDING').label).toBe('Pendente');
    expect(orderStatusMeta('CONFIRMED').label).toBe('Confirmado');
    expect(orderStatusMeta('CANCELLED').label).toBe('Cancelado');
  });

  it('mapeia status de pagamento', () => {
    expect(paymentStatusMeta('PAID').label).toBe('Pago');
    expect(paymentStatusMeta('WAITING_PAYMENT').label).toBe('Aguardando pagamento');
  });

  it('usa fallback seguro para valores desconhecidos', () => {
    const meta = eventStatusMeta('WHATEVER');
    expect(meta.color).toBe('gray');
    expect(meta.label).toBe('WHATEVER');
  });
});
