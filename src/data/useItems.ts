import { useQuery } from '@tanstack/react-query';
import { getItemData } from './getItemData';

export function useItems() {
  return useQuery({
    queryKey: ['itemData'],
    queryFn: getItemData,
    staleTime: 5 * 60 * 1000,
  });
}
