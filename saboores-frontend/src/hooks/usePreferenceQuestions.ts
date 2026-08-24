import { useQuery } from '@tanstack/react-query';
import { listPreferenceQuestions } from '../services/preferenceQuestions.service';
import { queryKeys } from '../lib/queryKeys';

/** Perguntas ativas do formulário de participação no racha (RP4). */
export function usePreferenceQuestions() {
  return useQuery({
    queryKey: queryKeys.preferenceQuestions.list(),
    queryFn: listPreferenceQuestions,
    staleTime: 5 * 60 * 1000,
  });
}
