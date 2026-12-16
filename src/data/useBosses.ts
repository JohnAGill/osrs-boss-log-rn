import { useQuery } from '@tanstack/react-query';
import { getBossData } from './getBossData';

export function useBosses() {
  return useQuery({
    queryKey: ['bossData'],
    queryFn: getBossData,
    staleTime: 5 * 60 * 1000,
  });
}
