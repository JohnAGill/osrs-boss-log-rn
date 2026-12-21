import { useQuery } from '@tanstack/react-query';
import { getBosses } from '../api/temple/client';

export function useBosses() {
  return useQuery({
    queryKey: ['bossData'],
    queryFn: getBosses,
    staleTime: 5 * 60 * 1000,
  });
}
