import type { TodayStats } from '@/types';
import { api } from './client';

export async function getStats(): Promise<TodayStats> {
  const response = await api.get<TodayStats>('/stats/today');
  return response.data;
}
