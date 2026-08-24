import { http } from './http';
import type { RankingItem } from '../types/api';

/** GET /ranking — ranking geral (F4.4). */
export async function getRanking(): Promise<RankingItem[]> {
  const { data } = await http.get<RankingItem[]>('/ranking');
  return data;
}
