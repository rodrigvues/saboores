import { useQuery } from '@tanstack/react-query';
import { getRanking } from '../services/ranking.service';
import { queryKeys } from '../lib/queryKeys';

/** Ranking geral (F4.4). */
export function useRanking() {
  return useQuery({
    queryKey: queryKeys.ranking.list(),
    queryFn: getRanking,
  });
}
