import { useMutation } from '@tanstack/react-query';
import { resetUserPassword } from '../services/users.service';

/** Reset de senha pelo admin (F3.2). */
export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: string; newPassword: string }) =>
      resetUserPassword(id, newPassword),
  });
}
