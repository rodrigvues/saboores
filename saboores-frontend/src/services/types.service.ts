import { http } from './http';
import type {
  CreateTypeRequest,
  TypeDetail,
  TypeListItem,
  UpdateTypeRequest,
} from '../types/api';

/** GET /types — tipos ativos para o picker/gestão. `mine` = só os meus. */
export async function listTypes(mine = false): Promise<TypeListItem[]> {
  const { data } = await http.get<TypeListItem[]>('/types', {
    params: mine ? { mine: 'true' } : undefined,
  });
  return data;
}

/** GET /types/:id — tipo + itens (inclui inativos quando posso editar). */
export async function getType(id: string): Promise<TypeDetail> {
  const { data } = await http.get<TypeDetail>(`/types/${id}`);
  return data;
}

/** POST /types — cria um tipo com seus itens. */
export async function createType(
  payload: CreateTypeRequest,
): Promise<TypeDetail> {
  const { data } = await http.post<TypeDetail>('/types', payload);
  return data;
}

/** PATCH /types/:id — edita o tipo e faz upsert dos itens. */
export async function updateType(
  id: string,
  payload: UpdateTypeRequest,
): Promise<TypeDetail> {
  const { data } = await http.patch<TypeDetail>(`/types/${id}`, payload);
  return data;
}
