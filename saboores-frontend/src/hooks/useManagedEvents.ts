import { useQuery } from '@tanstack/react-query';
import { listManagedEvents } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Rodadas que o usuário gerencia (ADMIN: todas; ORGANIZER: vinculadas). */
export function useManagedEvents() {
  return useQuery({
    queryKey: queryKeys.events.managed(),
    queryFn: listManagedEvents,
  });
}
