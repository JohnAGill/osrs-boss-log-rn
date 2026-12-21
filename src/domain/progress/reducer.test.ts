import { progressReducer } from './reducer';

test('the first kill starts a boss log with no drops', () => {
  const progress = progressReducer(
    {},
    {
      type: 'KILL_RECORDED',
      bossId: 'vorkath',
    },
  );

  expect(progress.vorkath).toEqual({ killCount: 1, drops: {} });
});

test('logging a drop before the first kill leaves the kill count at zero', () => {
  const progress = progressReducer(
    {},
    {
      type: 'DROP_RECEIVED',
      bossId: 'vorkath',
      itemId: 21992,
    },
  );

  expect(progress.vorkath).toEqual({ killCount: 0, drops: { 21992: 1 } });
});

test('a repeat drop updates only that item and preserves the previous state', () => {
  const previous = {
    abyssal_sire: { killCount: 12, drops: { 13262: 1, 13265: 3 } },
    vorkath: { killCount: 5, drops: {} },
  };

  const next = progressReducer(previous, {
    type: 'DROP_RECEIVED',
    bossId: 'abyssal_sire',
    itemId: 13262,
  });

  expect(next).toEqual({
    abyssal_sire: { killCount: 12, drops: { 13262: 2, 13265: 3 } },
    vorkath: { killCount: 5, drops: {} },
  });
  expect(previous.abyssal_sire.drops[13262]).toBe(1);
});
