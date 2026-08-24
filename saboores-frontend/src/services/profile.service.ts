import { http } from './http';
import type { PublicProfile, UpdateProfileRequest, User } from '../types/api';

/** GET /profile/me — perfil do próprio usuário (F3.3). */
export async function getMyProfile(): Promise<User> {
  const { data } = await http.get<User>('/profile/me');
  return data;
}

/** PATCH /profile/me — edita nome/sobrenome/apelido/bio/time (F3.3/F4.1). */
export async function updateMyProfile(
  payload: UpdateProfileRequest,
): Promise<User> {
  const { data } = await http.patch<User>('/profile/me', payload);
  return data;
}

/** POST /profile/me/avatar — envia a imagem (multipart) e retorna o perfil (F4.1). */
export async function uploadAvatar(file: File): Promise<User> {
  const form = new FormData();
  form.append('avatar', file);
  const { data } = await http.post<User>('/profile/me/avatar', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** GET /profile/:id — perfil público de outro usuário (F4.2). */
export async function getPublicProfile(id: string): Promise<PublicProfile> {
  const { data } = await http.get<PublicProfile>(`/profile/${id}`);
  return data;
}
