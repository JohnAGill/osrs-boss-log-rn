import _ from 'lodash';

type Boss = {
  id: string;
  name: string;
  dropIds: number[];
};

const getBossData = async () => {
  const data = await fetch(
    'https://templeosrs.com/api/collection-log/categories.php',
  );
  const results = await data.json();

  const bosses: Boss[] = _.map(
    results.bosses,
    (drops: number[], name: string): Boss => ({
      id: name,
      name: name
        .replaceAll('_', ' ')
        .split(' ')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' '),
      dropIds: drops,
    }),
  );
  return bosses;
};

export { getBossData };
