import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  inviteEventOrganizer,
  listEventOrganizers,
  removeEventOrganizer,
} from '../services/events.service';
import { queryKeys } from '../lib/queryKeys';

/** Organizadores de um evento (F3.1). */
export function useEventOrganizers(eventId: string) {
  return useQuery({
    queryKey: queryKeys.events.organizers(eventId),
    queryFn: () => listEventOrganizers(eventId),
  });
}

/** Convida um organizer por e-mail (F3.1). */
export function useInviteOrganizer(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => inviteEventOrganizer(eventId, email),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.organizers(eventId),
      });
    },
  });
}

/** Remove o vínculo de um organizer (F3.1). */
export function useRemoveOrganizer(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => removeEventOrganizer(eventId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.organizers(eventId),
      });
    },
  });
}
