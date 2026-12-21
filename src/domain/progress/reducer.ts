import type { BossProgress, PlayerProgress, ProgressAction } from './types';

export const progressReducer = (
  state: PlayerProgress,
  action: ProgressAction,
): PlayerProgress => {
  const { bossId } = action;
  const entry: BossProgress = state[bossId] ?? { killCount: 0, drops: {} };

  switch (action.type) {
    case 'KILL_RECORDED':
      return {
        ...state,
        [bossId]: { ...entry, killCount: entry.killCount + 1 },
      };

    case 'DROP_RECEIVED': {
      const { itemId } = action;
      return {
        ...state,
        [bossId]: {
          ...entry,
          drops: { ...entry.drops, [itemId]: (entry.drops[itemId] ?? 0) + 1 },
        },
      };
    }
  }
};
