import { http } from './http';
import type { PreferenceQuestion } from '../types/api';

/** GET /preference-questions — perguntas ativas do formulário do racha (RP4). */
export async function listPreferenceQuestions(): Promise<PreferenceQuestion[]> {
  const { data } = await http.get<PreferenceQuestion[]>('/preference-questions');
  return data;
}
