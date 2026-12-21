import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProgressRepository } from '../../domain/progress/repository';
import { isPlayerProgress } from './validation';

const storageKey = 'player-progress';

export const asyncStorageProgressRepository: ProgressRepository = {
  async load() {
    const json = await AsyncStorage.getItem(storageKey);

    if (json === null) return {};

    const data: unknown = JSON.parse(json);

    if (!isPlayerProgress(data)) {
      throw new Error('Invalid player progress data');
    }

    return data;
  },

  async save(progress) {
    await AsyncStorage.setItem(storageKey, JSON.stringify(progress));
  },
};
