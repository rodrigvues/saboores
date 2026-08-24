import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SessionContext,
  type LoginInput,
  type RegisterInput,
  type SessionContextValue,
  type SessionUser,
} from './session-context';
import {
  login as apiLogin,
  logout as apiLogout,
  logoutAll as apiLogoutAll,
  refresh as apiRefresh,
  register as apiRegister,
  setAuthFailureHandler,
} from '../services/auth.service';
import type { User } from '../types/api';

function toSessionUser(dto: User): SessionUser {
  return {
    id: dto.id,
    name: dto.name,
    surname: dto.surname,
    fullName: dto.fullName,
    email: dto.email,
    role: dto.role,
    displayName: dto.displayName,
    avatarUrl: dto.avatarUrl,
    bio: dto.bio,
    team: dto.team,
    isAdmin: dto.role === 'ADMIN',
    isOrganizer: dto.role === 'ORGANIZER',
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Falha de refresh em background (sessão expirada/revogada) → derruba o usuário.
  useEffect(() => {
    setAuthFailureHandler(() => setUser(null));
    return () => setAuthFailureHandler(null);
  }, []);

  // Silent refresh no boot: restaura a sessão a partir do cookie httpOnly.
  // `apiRefresh` é single-flight, então o duplo-mount do StrictMode dispara
  // apenas UMA chamada (evitando a detecção de reuso no backend).
  useEffect(() => {
    apiRefresh()
      .then((res) => setUser(toSessionUser(res.user)))
      .catch(() => setUser(null))
      .finally(() => setIsBootstrapping(false));
  }, []);

  const login = useCallback(async (input: LoginInput): Promise<SessionUser> => {
    setIsSubmitting(true);
    try {
      const res = await apiLogin({
        email: input.email.trim().toLowerCase(),
        password: input.password,
      });
      const sessionUser = toSessionUser(res.user);
      setUser(sessionUser);
      return sessionUser;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<SessionUser> => {
      setIsSubmitting(true);
      try {
        const res = await apiRegister({
          name: input.name.trim(),
          surname: input.surname.trim(),
          email: input.email.trim().toLowerCase(),
          password: input.password,
        });
        const sessionUser = toSessionUser(res.user);
        setUser(sessionUser);
        return sessionUser;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await apiLogoutAll();
    } finally {
      setUser(null);
    }
  }, []);

  // Atualiza o usuário da sessão (ex.: após editar o próprio perfil) sem
  // recarregar a página — mantém header/avatar em sincronia.
  const applyUser = useCallback((dto: User) => {
    setUser(toSessionUser(dto));
  }, []);

  // Renova a sessão pelo cookie e reaplica o usuário (ex.: após virar ORGANIZER).
  const refreshSession = useCallback(async () => {
    const res = await apiRefresh();
    setUser(toSessionUser(res.user));
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.isAdmin ?? false,
      isOrganizer: user?.isOrganizer ?? false,
      isBootstrapping,
      isSubmitting,
      login,
      register,
      logout,
      logoutAll,
      applyUser,
      refreshSession,
    }),
    [
      user,
      isBootstrapping,
      isSubmitting,
      login,
      register,
      logout,
      logoutAll,
      applyUser,
      refreshSession,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
