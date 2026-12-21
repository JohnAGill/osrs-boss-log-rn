import {
  getCollectedDropCount,
  getCompletionPercentage,
  getVisibleBosses,
} from './selectors';

const sire = {
  id: 'abyssal_sire',
  name: 'Abyssal Sire',
  dropIds: [13262, 13265, 4151],
};
const vorkath = { id: 'vorkath', name: 'Vorkath', dropIds: [21992] };
const bosses = [sire, vorkath];

test('only distinct, owned items on the current drop list count towards completion', () => {
  const progress = {
    abyssal_sire: { killCount: 10, drops: { 13262: 4, 13265: 0, 999: 1 } },
  };

  expect(getCollectedDropCount(sire, progress)).toBe(1);
  expect(getCompletionPercentage(sire, progress)).toBeCloseTo(33.33);
});

test('an untracked boss starts with zero collected drops', () => {
  expect(getCollectedDropCount(sire, {})).toBe(0);
});

test('a boss with no possible drops has zero completion', () => {
  expect(getCompletionPercentage({ ...sire, dropIds: [] }, {})).toBe(0);
});

test('search matches part of a name regardless of case or surrounding spaces', () => {
  expect(getVisibleBosses(bosses, '  sIr  ')).toEqual([sire]);
});

test('clearing a search restores the full list in catalogue order', () => {
  expect(getVisibleBosses(bosses, 'missing')).toEqual([]);
  expect(getVisibleBosses(bosses, '   ')).toEqual([sire, vorkath]);
});
