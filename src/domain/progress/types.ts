export type BossProgress = {
  killCount: number;
  drops: Partial<Record<number, number>>;
};

export type PlayerProgress = Partial<Record<string, BossProgress>>;

export type ProgressAction =
  | { type: 'KILL_RECORDED'; bossId: string }
  | { type: 'DROP_RECEIVED'; bossId: string; itemId: number };
