import { useQuery } from '@tanstack/react-query';
import { getEvent } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Detalhe de uma rodada (com itens). Desabilitado enquanto `id` for indefinido. */
export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.detail(id ?? ''),
    queryFn: () => getEvent(id as string),
    enabled: Boolean(id),
  });
}
