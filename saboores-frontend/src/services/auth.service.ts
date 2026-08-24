import {
  http,
  refreshSession,
  setAccessToken,
  setAuthFailureHandler,
} from './http';
import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  User,
} from '../types/api';

/** POST /auth/register — cria a conta (senha) e já abre a sessão. */
export async function register(
  payload: RegisterRequest,
): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/auth/register', payload);
  setAccessToken(data.accessToken);
  return data;
}

/** POST /auth/login — autentica por e-mail + senha. */
export async function login(payload: LoginRequest): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/auth/login', payload);
  setAccessToken(data.accessToken);
  return data;
}

/** POST /auth/refresh (single-flight) — renova a sessão pelo cookie httpOnly. */
export const refresh = refreshSession;

/** POST /auth/logout — revoga o refresh atual e limpa o access em memória. */
export async function logout(): Promise<void> {
  try {
    await http.post('/auth/logout');
  } finally {
    setAccessToken(null);
  }
}

/** GET /auth/me — perfil do usuário do token atual. */
export async function me(): Promise<User> {
  const { data } = await http.get<User>('/auth/me');
  return data;
}

/** POST /auth/change-password (F3.4) — troca a senha do usuário logado. */
export async function changePassword(
  payload: ChangePasswordRequest,
): Promise<void> {
  await http.post('/auth/change-password', payload);
}

/**
 * POST /auth/logout-all (F3.6) — revoga TODAS as sessões (inclusive a atual).
 * Limpa o access em memória ao final, como o logout comum.
 */
export async function logoutAll(): Promise<void> {
  try {
    await http.post('/auth/logout-all');
  } finally {
    setAccessToken(null);
  }
}

/** POST /auth/forgot-password (F3.5) — dispara o e-mail de redefinição. */
export async function forgotPassword(
  payload: ForgotPasswordRequest,
): Promise<void> {
  await http.post('/auth/forgot-password', payload);
}

/** PATCH /auth/forgot-password (F3.5) — consome o token e define a nova senha. */
export async function resetPassword(
  payload: ResetPasswordRequest,
): Promise<void> {
  await http.patch('/auth/forgot-password', payload);
}

// Reexporta o registro do handler de falha de auth para o SessionProvider
// trabalhar só com a camada de serviço.
export { setAuthFailureHandler };
