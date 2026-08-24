import { useMutation } from '@tanstack/react-query';
import { resetPassword } from '../services/auth.service';
import type { ResetPasswordRequest } from '../types/api';

/** Consome o token e define a nova senha (F3.5). */
export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordRequest) => resetPassword(payload),
    // Tela de redefinição trata o erro inline.
    meta: { skipGlobalError: true },
  });
}
