import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadAvatar } from '../services/profile.service';
import { queryKeys } from '../lib/queryKeys';
import { useSession } from '../contexts/session-context';

/** Envia o avatar (F4.1) e sincroniza sessão + cache do perfil. */
export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const { applyUser } = useSession();
  return useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
    // Erro de upload exibido inline (abaixo do avatar).
    meta: { skipGlobalError: true },
    onSuccess: (user) => {
      applyUser(user);
      queryClient.setQueryData(queryKeys.profile.me(), user);
    },
  });
}
