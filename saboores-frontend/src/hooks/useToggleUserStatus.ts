import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setUserStatus } from '../services/users.service';
import { queryKeys } from '../lib/queryKeys';

/** Ativa/desativa uma conta (F3.2/F3.7) e revalida o diretório. */
export function useToggleUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      setUserStatus(id, active),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}
