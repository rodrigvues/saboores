import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createOrder } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';

/** Cria um pedido e invalida histórico + detalhe da rodada. */
export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    // A finalização mostra o erro inline no card da rodada.
    meta: { skipGlobalError: true },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.detail(variables.eventId),
      });
    },
  });
}
