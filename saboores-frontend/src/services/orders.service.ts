import { http } from './http';
import type {
  CancelOrderResponse,
  ConfirmPaymentResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  CreatePizzaParticipationRequest,
  DeliverOrderResponse,
  PizzaParticipation,
  UpdateParticipationRequest,
  UserOrder,
} from '../types/api';

/** POST /orders — cria um pedido para uma rodada aberta (usuário vem do token). */
export async function createOrder(
  payload: CreateOrderRequest,
): Promise<CreateOrderResponse> {
  const { data } = await http.post<CreateOrderResponse>('/orders', payload);
  return data;
}

/** POST /orders (racha) — cria a participação (votos + fatias + respostas). */
export async function createPizzaParticipation(
  payload: CreatePizzaParticipationRequest,
): Promise<PizzaParticipation> {
  const { data } = await http.post<PizzaParticipation>('/orders', payload);
  return data;
}

/** GET /orders/participation/:eventId (racha) — minha participação (ou null). */
export async function getMyParticipation(
  eventId: string,
): Promise<PizzaParticipation | null> {
  const { data } = await http.get<PizzaParticipation | null>(
    `/orders/participation/${eventId}`,
  );
  return data;
}

/** PATCH /orders/:id (racha) — edita a própria participação (≤10min, aberta). */
export async function editParticipation(
  orderId: string,
  payload: UpdateParticipationRequest,
): Promise<PizzaParticipation> {
  const { data } = await http.patch<PizzaParticipation>(
    `/orders/${orderId}`,
    payload,
  );
  return data;
}

/** PATCH /orders/:id/cancel-by-organizer — racha: cancelamento pelo organizador. */
export async function cancelOrderByOrganizer(
  orderId: string,
): Promise<CancelOrderResponse> {
  const { data } = await http.patch<CancelOrderResponse>(
    `/orders/${orderId}/cancel-by-organizer`,
  );
  return data;
}

/** GET /orders — histórico de pedidos do usuário do token (recentes primeiro). */
export async function listUserOrders(): Promise<UserOrder[]> {
  const { data } = await http.get<UserOrder[]>('/orders');
  return data;
}

/** PATCH /orders/:id/cancel — cancela um pedido PENDING do próprio usuário. */
export async function cancelOrder(
  orderId: string,
): Promise<CancelOrderResponse> {
  const { data } = await http.patch<CancelOrderResponse>(
    `/orders/${orderId}/cancel`,
  );
  return data;
}

/** PATCH /orders/:id/confirm-payment — confirma pagamento (admin/organizer). */
export async function confirmPayment(
  orderId: string,
): Promise<ConfirmPaymentResponse> {
  const { data } = await http.patch<ConfirmPaymentResponse>(
    `/orders/${orderId}/confirm-payment`,
  );
  return data;
}

/** PATCH /orders/:id/deliver — confirma a entrega (admin/organizer). */
export async function deliverOrder(
  orderId: string,
): Promise<DeliverOrderResponse> {
  const { data } = await http.patch<DeliverOrderResponse>(
    `/orders/${orderId}/deliver`,
  );
  return data;
}
