import { useQuery } from '@tanstack/react-query';
import { getItems } from '../api/temple/client';

export function useItems() {
  return useQuery({
    queryKey: ['itemData'],
    queryFn: getItems,
    staleTime: 5 * 60 * 1000,
  });
}
