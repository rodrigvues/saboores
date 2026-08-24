import { useQuery } from '@tanstack/react-query';
import { getEventSummary } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Visão consolidada da rodada para retirada (admin). */
export function useEventSummary(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.summary(id ?? ''),
    queryFn: () => getEventSummary(id as string),
    enabled: Boolean(id),
  });
}
