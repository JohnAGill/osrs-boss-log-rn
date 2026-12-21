import type { PlayerProgress } from './types';

export interface ProgressRepository {
  load(): Promise<PlayerProgress>;
  save(progress: PlayerProgress): Promise<void>;
}
