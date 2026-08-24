import { http } from './http';
import type {
  AdminOrder,
  CreateEventRequest,
  CreatePizzaEventRequest,
  EventDetail,
  EventListItem,
  EventOrganizer,
  EventParticipant,
  EventSummary,
  PizzaDashboard,
  UpdateEventRequest,
} from '../types/api';

/** GET /events — lista as rodadas disponíveis (formato enxuto). */
export async function listEvents(): Promise<EventListItem[]> {
  const { data } = await http.get<EventListItem[]>('/events');
  return data;
}

/** GET /events/managed — rodadas que o usuário gerencia (Parte 1). */
export async function listManagedEvents(): Promise<EventListItem[]> {
  const { data } = await http.get<EventListItem[]>('/events/managed');
  return data;
}

/** POST /events — cria a rodada (pastel: tipo existente/novo; racha: config + PIX). */
export async function createEvent(
  payload: CreateEventRequest | CreatePizzaEventRequest,
): Promise<EventDetail> {
  const { data } = await http.post<EventDetail>('/events', payload);
  return data;
}

/** PATCH /events/:id — edita a rodada (nome/datas/status). */
export async function updateEvent(
  id: string,
  payload: UpdateEventRequest,
): Promise<EventDetail> {
  const { data } = await http.patch<EventDetail>(`/events/${id}`, payload);
  return data;
}

/** GET /events/:id — detalhes da rodada, incluindo itens/sabores ativos. */
export async function getEvent(id: string): Promise<EventDetail> {
  const { data } = await http.get<EventDetail>(`/events/${id}`);
  return data;
}

/** GET /events/:id/orders — todos os pedidos da rodada (visão admin). */
export async function getEventOrders(id: string): Promise<AdminOrder[]> {
  const { data } = await http.get<AdminOrder[]>(`/events/${id}/orders`);
  return data;
}

/** GET /events/:id/summary — visão consolidada para retirada/produção (pastel). */
export async function getEventSummary(id: string): Promise<EventSummary> {
  const { data } = await http.get<EventSummary>(`/events/${id}/summary`);
  return data;
}

/** GET /events/:id/summary (racha) — dashboard de recomendação do organizador (RP6). */
export async function getEventDashboard(id: string): Promise<PizzaDashboard> {
  const { data } = await http.get<PizzaDashboard>(`/events/${id}/summary`);
  return data;
}

/** POST /events/:id/lock — racha: fecha as escolhas (RP9). */
export async function lockEventChoices(id: string): Promise<PizzaDashboard> {
  const { data } = await http.post<PizzaDashboard>(`/events/${id}/lock`);
  return data;
}

/** POST /events/:id/cost — racha: custo real + evidência (multipart) → rateio. */
export async function registerEventCost(
  id: string,
  payload: { actualTotalCost: number; evidence?: File | null },
): Promise<PizzaDashboard> {
  const form = new FormData();
  form.append('actualTotalCost', String(payload.actualTotalCost));
  if (payload.evidence) {
    form.append('evidence', payload.evidence);
  }
  const { data } = await http.post<PizzaDashboard>(`/events/${id}/cost`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** GET /events/:id/organizers — organizadores do evento (F3.1). */
export async function listEventOrganizers(
  id: string,
): Promise<EventOrganizer[]> {
  const { data } = await http.get<EventOrganizer[]>(`/events/${id}/organizers`);
  return data;
}

/** POST /events/:id/invite — convida um organizer por e-mail (F3.1). */
export async function inviteEventOrganizer(
  id: string,
  email: string,
): Promise<void> {
  await http.post(`/events/${id}/invite`, { email });
}

/** DELETE /events/:id/organizers/:userId — remove o vínculo (F3.1). */
export async function removeEventOrganizer(
  id: string,
  userId: string,
): Promise<void> {
  await http.delete(`/events/${id}/organizers/${userId}`);
}

/** GET /events/:id/participants — lista mínima de participantes (F4.2). */
export async function listEventParticipants(
  id: string,
): Promise<EventParticipant[]> {
  const { data } = await http.get<EventParticipant[]>(
    `/events/${id}/participants`,
  );
  return data;
}
