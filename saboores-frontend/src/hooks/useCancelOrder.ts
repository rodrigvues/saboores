import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cancelOrder } from '../services/orders.service';
import { queryKeys } from '../lib/queryKeys';

interface CancelOrderVariables {
  orderId: string;
}

/** Cancela um pedido do próprio usuário e atualiza o histórico. */
export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId }: CancelOrderVariables) => cancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
