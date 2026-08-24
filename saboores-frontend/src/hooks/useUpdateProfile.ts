import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMyProfile } from '../services/profile.service';
import { queryKeys } from '../lib/queryKeys';
import { useSession } from '../contexts/session-context';
import type { UpdateProfileRequest } from '../types/api';

/** Edita o próprio perfil e mantém a sessão (header/avatar) em sincronia. */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { applyUser } = useSession();
  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) => updateMyProfile(payload),
    // Erro exibido inline no formulário de perfil.
    meta: { skipGlobalError: true },
    onSuccess: (user) => {
      applyUser(user);
      queryClient.setQueryData(queryKeys.profile.me(), user);
    },
  });
}
