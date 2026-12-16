import _ from 'lodash';

type Item = {
  id: number;
  name: string;
};

const getItemData = async () => {
  const data = await fetch(
    'https://templeosrs.com/api/collection-log/items.php',
  );
  const results = await data.json();
  const items: Item[] = _.map(
    results.items,
    (name: string, id: number): Item => ({
      id,
      name: name,
    }),
  );

  return items;
};

export { getItemData };
