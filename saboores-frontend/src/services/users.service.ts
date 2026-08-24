import { http } from './http';
import type { ListUsersParams, PaginatedUsers } from '../types/api';

/** GET /users — diretório admin paginado (F3.2). */
export async function listUsers(
  params: ListUsersParams,
): Promise<PaginatedUsers> {
  const { data } = await http.get<PaginatedUsers>('/users', { params });
  return data;
}

/** POST /users/:id/reset-password — admin define nova senha (F3.2). */
export async function resetUserPassword(
  id: string,
  newPassword: string,
): Promise<void> {
  await http.post(`/users/${id}/reset-password`, { newPassword });
}

/** PATCH /users/:id/status — ativar/desativar conta (F3.2/F3.7). */
export async function setUserStatus(id: string, active: boolean): Promise<void> {
  await http.patch(`/users/${id}/status`, { active });
}
