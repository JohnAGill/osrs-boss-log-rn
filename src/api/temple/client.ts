import { mapBosses, mapItems } from './mappers';
import { isCategoriesResponse, isItemsResponse } from './validation';

const baseURL = 'https://templeosrs.com/api/collection-log/';

const getData = async <T>(
  path: string,
  isValid: (data: unknown) => data is T,
): Promise<T> => {
  const response = await fetch(baseURL + path);
  if (!response.ok) {
    throw new Error(`TempleOSRS ${path} failed (HTTP ${response.status})`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch (cause) {
    throw new Error(`TempleOSRS ${path} returned invalid JSON`, { cause });
  }

  if (!isValid(data)) {
    throw new Error(`TempleOSRS ${path} returned unexpected data`);
  }
  return data;
};

const getBosses = async () => {
  const data = await getData('categories.php', isCategoriesResponse);
  return mapBosses(data);
};

const getItems = async () => {
  const data = await getData('items.php', isItemsResponse);
  return mapItems(data);
};

export { getBosses, getItems };
