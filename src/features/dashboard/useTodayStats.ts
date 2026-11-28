import { getStats } from '@/api/stats';
import { useQuery } from '@tanstack/react-query';

export default function useTodayStats() {
  return useQuery({ queryKey: ['stats'], queryFn: getStats });
}
