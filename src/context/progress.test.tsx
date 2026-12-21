import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import usePlayerProgress from '../hooks/usePlayerProgress';
import { ProgressProvider } from './progress';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

test('shares progress across screens and saves rapid updates together', async () => {
  const saved = { vorkath: { killCount: 5, drops: { 21992: 1 } } };
  jest
    .mocked(AsyncStorage.getItem)
    .mockResolvedValueOnce(JSON.stringify(saved));
  const { result } = await renderHook(
    () => ({ list: usePlayerProgress(), details: usePlayerProgress() }),
    { wrapper: ProgressProvider },
  );

  expect(result.current.list.playerProgress).toEqual(saved);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  await act(() => {
    result.current.details.updateKillCount('vorkath');
    result.current.details.updateKillCount('vorkath');
    result.current.details.updateDrops('vorkath', 21992);
  });

  const updated = { vorkath: { killCount: 7, drops: { 21992: 2 } } };
  expect(result.current.list.playerProgress).toEqual(updated);
  expect(AsyncStorage.setItem).toHaveBeenLastCalledWith(
    'player-progress',
    JSON.stringify(updated),
  );
});

test('preserves stored progress when loading fails', async () => {
  jest
    .mocked(AsyncStorage.getItem)
    .mockRejectedValueOnce(new Error('Read failed'));
  const { result } = await renderHook(usePlayerProgress, {
    wrapper: ProgressProvider,
  });
  expect(result.current.storageError).toBeTruthy();
  await act(() => result.current.updateKillCount('vorkath'));
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});
