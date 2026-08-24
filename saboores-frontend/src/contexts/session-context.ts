import { createContext, useContext } from 'react';
import type { Role, User } from '../types/api';

/** Usuário da sessão. */
export interface SessionUser {
  id: string;
  name: string;
  surname: string;
  fullName: string;
  email: string;
  role: Role;
  /** F4.1 — identidade enriquecida (null quando não definidos). */
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  team: string | null;
  /** Derivado de `role === 'ADMIN'` (vindo do backend). */
  isAdmin: boolean;
  /** Derivado de `role === 'ORGANIZER'`. ADMIN não é organizer (acessa tudo). */
  isOrganizer: boolean;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  surname: string;
  email: string;
  password: string;
}

export interface SessionContextValue {
  user: SessionUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isOrganizer: boolean;
  /** True enquanto o silent refresh do boot está em andamento. */
  isBootstrapping: boolean;
  /** True enquanto um login/registro está em andamento. */
  isSubmitting: boolean;
  login: (input: LoginInput) => Promise<SessionUser>;
  register: (input: RegisterInput) => Promise<SessionUser>;
  logout: () => Promise<void>;
  /** F3.6 — encerra TODAS as sessões (inclusive a atual) e desloga localmente. */
  logoutAll: () => Promise<void>;
  /** Atualiza o usuário da sessão a partir de um DTO (ex.: após editar perfil). */
  applyUser: (user: User) => void;
  /**
   * Renova a sessão pelo cookie (silent refresh) e reaplica o usuário. Usado, por
   * exemplo, após o USER criar a 1ª rodada e ser promovido a ORGANIZER, para o
   * novo papel/menu valerem na hora (sem esperar o refresh automático).
   */
  refreshSession: () => Promise<void>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession deve ser usado dentro de <SessionProvider>.');
  }
  return ctx;
}
