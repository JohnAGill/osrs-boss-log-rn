import type { CategoriesResponse, ItemsResponse } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isCategoriesResponse(
  data: unknown,
): data is CategoriesResponse {
  if (!isRecord(data) || !isRecord(data.bosses)) return false;

  return Object.entries(data.bosses).every(
    ([id, drops]) =>
      id.trim() !== '' &&
      Array.isArray(drops) &&
      drops.every(Number.isSafeInteger),
  );
}

export function isItemsResponse(data: unknown): data is ItemsResponse {
  if (!isRecord(data) || !isRecord(data.items)) return false;

  return Object.entries(data.items).every(
    ([id, name]) =>
      /^\d+$/.test(id) &&
      Number.isSafeInteger(Number(id)) &&
      typeof name === 'string' &&
      name.trim() !== '',
  );
}
