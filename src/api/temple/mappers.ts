import { CategoriesResponse, ItemsResponse } from './types';
import { Boss, Item } from '../../domain/catalogue/types';

const mapBosses = (data: CategoriesResponse): Boss[] => {
  return Object.entries(data.bosses).map(([id, dropIds]) => ({
    id,
    name: id
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '),
    dropIds,
  }));
};

const mapItems = (data: ItemsResponse): Item[] => {
  return Object.entries(data.items).map(([id, name]) => ({
    id: Number(id),
    name,
  }));
};

export { mapBosses, mapItems };
