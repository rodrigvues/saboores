import type { EventStatus, OrderStatus, PaymentStatus } from '../types/api';

export interface StatusMeta {
  label: string;
  /** Cor do tema Mantine para Badge/ThemeIcon. */
  color: string;
}

const FALLBACK: StatusMeta = { label: 'Desconhecido', color: 'gray' };

export const EVENT_STATUS_META: Record<EventStatus, StatusMeta> = {
  OPEN: { label: 'Aberta', color: 'teal' },
  CLOSED: { label: 'Encerrada', color: 'gray' },
  DRAFT: { label: 'Rascunho', color: 'yellow' },
};

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  PENDING: { label: 'Pendente', color: 'yellow' },
  CONFIRMED: { label: 'Confirmado', color: 'teal' },
  DELIVERED: { label: 'Entregue', color: 'blue' },
  CANCELLED: { label: 'Cancelado', color: 'red' },
  EXPIRED: { label: 'Expirado', color: 'gray' },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusMeta> = {
  WAITING_PAYMENT: { label: 'Aguardando pagamento', color: 'orange' },
  PAID: { label: 'Pago', color: 'teal' },
  NOT_PAID: { label: 'Não pago', color: 'red' },
};

// Getters seguros — nunca quebram caso a API envie um valor inesperado.
export function eventStatusMeta(status: string): StatusMeta {
  return EVENT_STATUS_META[status as EventStatus] ?? { ...FALLBACK, label: status };
}
export function orderStatusMeta(status: string): StatusMeta {
  return ORDER_STATUS_META[status as OrderStatus] ?? { ...FALLBACK, label: status };
}
export function paymentStatusMeta(status: string): StatusMeta {
  return PAYMENT_STATUS_META[status as PaymentStatus] ?? { ...FALLBACK, label: status };
}
