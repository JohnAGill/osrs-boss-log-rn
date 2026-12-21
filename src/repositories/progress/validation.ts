import type { BossProgress, PlayerProgress } from '../../domain/progress/types';
import { isRecord } from '../../utils/validation';

function isValidCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isBossProgress(data: unknown): data is BossProgress {
  if (!isRecord(data)) return false;

  if (!isValidCount(data.killCount)) return false;

  if (!isRecord(data.drops)) return false;

  return Object.entries(data.drops).every(
    ([itemId, count]) =>
      /^(0|[1-9]\d*)$/.test(itemId) &&
      Number.isSafeInteger(Number(itemId)) &&
      isValidCount(count),
  );
}

export function isPlayerProgress(data: unknown): data is PlayerProgress {
  if (!isRecord(data)) return false;

  return Object.entries(data).every(
    ([bossId, progress]) => bossId.trim() !== '' && isBossProgress(progress),
  );
}
