import { Boss } from '../catalogue/types';
import { PlayerProgress } from './types';

const getCollectedDropCount = (
  boss: Boss,
  progress: PlayerProgress,
): number => {
  const drops = progress[boss.id]?.drops;
  if (!drops) return 0;
  return boss.dropIds.filter((id) => (drops[id] ?? 0) > 0).length;
};
const getCompletionPercentage = (
  boss: Boss,
  progress: PlayerProgress,
): number => {
  if (!boss.dropIds.length) return 0;

  return (getCollectedDropCount(boss, progress) / boss.dropIds.length) * 100;
};
const getVisibleBosses = (bosses: Boss[], searchTerm: string) => {
  const term = searchTerm.trim().toLowerCase();
  if (!term) return bosses;
  return bosses.filter((boss) => boss.name.toLowerCase().includes(term));
};

export { getCollectedDropCount, getCompletionPercentage, getVisibleBosses };
