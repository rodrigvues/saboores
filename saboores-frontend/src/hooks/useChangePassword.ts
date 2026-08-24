import { useMutation } from '@tanstack/react-query';
import { changePassword } from '../services/auth.service';
import type { ChangePasswordRequest } from '../types/api';

/** Troca a senha do usuário logado (F3.4). */
export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordRequest) => changePassword(payload),
    // Erro exibido inline no formulário de troca de senha.
    meta: { skipGlobalError: true },
  });
}
