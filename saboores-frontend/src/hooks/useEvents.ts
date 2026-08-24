import { useQuery } from '@tanstack/react-query';
import { listEvents } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Lista de rodadas disponíveis. */
export function useEvents() {
  return useQuery({
    queryKey: queryKeys.events.list(),
    queryFn: listEvents,
  });
}
