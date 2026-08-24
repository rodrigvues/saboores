import { useMutation } from '@tanstack/react-query';
import { forgotPassword } from '../services/auth.service';

/** Pedido de redefinição de senha (F3.5). Resposta sempre genérica. */
export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => forgotPassword({ email }),
    // Tela de "esqueci a senha" trata o estado inline.
    meta: { skipGlobalError: true },
  });
}
