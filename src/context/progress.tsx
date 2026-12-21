import {
  createContext,
  type PropsWithChildren,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { progressReducer } from '../domain/progress/reducer';
import type { PlayerProgress, ProgressAction } from '../domain/progress/types';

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

  const dispatch = (action: ProgressAction) => {
    setState((current) => {
      if (!current) return current;
      return {
        data: progressReducer(current.data, action),
        edited: true,
      };
    });
  };

  const value: ProgressValue = {
    playerProgress: state?.data ?? {},
    isReady: state !== undefined,
    storageError,
    updateKillCount: (bossId) => dispatch({ type: 'KILL_RECORDED', bossId }),
    updateDrops: (bossId, itemId) =>
      dispatch({ type: 'DROP_RECEIVED', bossId, itemId }),
  };

  return <ProgressContext value={value}>{children}</ProgressContext>;
};

export { ProgressContext, ProgressProvider };
