import {
  createContext,
  type PropsWithChildren,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type BossProgress = {
  killCount: number;
  drops: Partial<Record<number, number>>;
};

type PlayerProgress = Partial<Record<string, BossProgress>>;

type ProgressValue = {
  playerProgress: PlayerProgress;
  isReady: boolean;
  storageError: string | null;
  updateKillCount: (boss: string) => void;
  updateDrops: (boss: string, drop: number) => void;
};

const storageKey = 'player-progress';
const ProgressContext = createContext<ProgressValue | null>(null);

const ProgressProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState<{
    data: PlayerProgress;
    edited: boolean;
  }>();
  const [storageError, setStorageError] = useState<string | null>(null);
  const pendingSave = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey)
      .then((json) => {
        const data = json === null ? {} : JSON.parse(json);
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          throw new Error('Invalid progress data');
        }
        if (active) setState({ data, edited: false });
      })
      .catch(() => {
        if (active)
          setStorageError('Couldn’t load progress. Reopen the app to retry.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state?.edited) return;
    pendingSave.current = pendingSave.current
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(state.data)))
      .then(() => setStorageError(null))
      .catch(() => setStorageError('Couldn’t save progress on this device.'));
  }, [state]);

  const updateBoss = (
    boss: string,
    update: (entry: BossProgress) => BossProgress,
  ) => {
    setState((current) => {
      if (!current) return current;
      const entry = current.data[boss] ?? { killCount: 0, drops: {} };
      return {
        data: { ...current.data, [boss]: update(entry) },
        edited: true,
      };
    });
  };

  const value: ProgressValue = {
    playerProgress: state?.data ?? {},
    isReady: state !== undefined,
    storageError,
    updateKillCount: (boss) =>
      updateBoss(boss, (entry) => ({
        ...entry,
        killCount: entry.killCount + 1,
      })),
    updateDrops: (boss, drop) =>
      updateBoss(boss, (entry) => ({
        ...entry,
        drops: { ...entry.drops, [drop]: (entry.drops[drop] ?? 0) + 1 },
      })),
  };

  return <ProgressContext value={value}>{children}</ProgressContext>;
};

export { ProgressContext, ProgressProvider };
