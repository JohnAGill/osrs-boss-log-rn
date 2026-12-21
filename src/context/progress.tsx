import {
  createContext,
  type PropsWithChildren,
  useEffect,
  useRef,
  useState,
} from 'react';
import { progressReducer } from '../domain/progress/reducer';
import type { PlayerProgress, ProgressAction } from '../domain/progress/types';
import type { ProgressRepository } from '../domain/progress/repository';

type ProgressValue = {
  playerProgress: PlayerProgress;
  isReady: boolean;
  storageError: string | null;
  updateKillCount: (boss: string) => void;
  updateDrops: (boss: string, drop: number) => void;
};

type ProgressProviderProps = PropsWithChildren<{
  repository: ProgressRepository;
}>;

const ProgressContext = createContext<ProgressValue | null>(null);

const ProgressProvider = ({ children, repository }: ProgressProviderProps) => {
  const [state, setState] = useState<{
    data: PlayerProgress;
    edited: boolean;
  }>();
  const [storageError, setStorageError] = useState<string | null>(null);
  const pendingSave = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;

    repository
      .load()
      .then((data) => {
        if (active) setState({ data, edited: false });
      })
      .catch(() => {
        if (active) {
          setStorageError('Couldn’t load progress. Reopen the app to retry.');
        }
      });

    return () => {
      active = false;
    };
  }, [repository]);

  useEffect(() => {
    if (!state?.edited) return;
    pendingSave.current = pendingSave.current
      .then(() => repository.save(state.data))
      .then(() => setStorageError(null))
      .catch(() => setStorageError('Couldn’t save progress on this device.'));
  }, [state, repository]);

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
