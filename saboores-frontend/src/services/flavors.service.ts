import { http } from './http';
import type {
  CreateFlavorRequest,
  PizzaFlavor,
  UpdateFlavorRequest,
} from '../types/api';

/** GET /flavors?eventId= — sabores para a escolha do participante (globais + extras). */
export async function listFlavorsForEvent(
  eventId: string,
): Promise<PizzaFlavor[]> {
  const { data } = await http.get<PizzaFlavor[]>('/flavors', {
    params: { eventId },
  });
  return data;
}

/** GET /flavors/manage — sabores que o usuário pode editar (CRUD). */
export async function listManageableFlavors(): Promise<PizzaFlavor[]> {
  const { data } = await http.get<PizzaFlavor[]>('/flavors/manage');
  return data;
}

/** POST /flavors — cria sabor padrão (ADMIN) ou extra de evento (organizer). */
export async function createFlavor(
  payload: CreateFlavorRequest,
): Promise<PizzaFlavor> {
  const { data } = await http.post<PizzaFlavor>('/flavors', payload);
  return data;
}

/** PATCH /flavors/:id — edita/desativa um sabor. */
export async function updateFlavor(
  id: string,
  payload: UpdateFlavorRequest,
): Promise<PizzaFlavor> {
  const { data } = await http.patch<PizzaFlavor>(`/flavors/${id}`, payload);
  return data;
}
