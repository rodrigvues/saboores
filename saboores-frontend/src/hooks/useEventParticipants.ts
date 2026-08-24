import { useQuery } from '@tanstack/react-query';
import { listEventParticipants } from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Participantes de um evento (F4.2). */
export function useEventParticipants(eventId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.events.participants(eventId ?? ''),
    queryFn: () => listEventParticipants(eventId as string),
    enabled: Boolean(eventId),
  });
}
