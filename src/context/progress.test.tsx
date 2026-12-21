import type { PropsWithChildren } from 'react';
import { act, renderHook } from '@testing-library/react-native';
import type { ProgressRepository } from '../domain/progress/repository';
import usePlayerProgress from '../hooks/usePlayerProgress';
import { ProgressProvider } from './progress';

function createTestProvider() {
  const repository: jest.Mocked<ProgressRepository> = {
    load: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
  };

  function Wrapper({ children }: PropsWithChildren) {
    return (
      <ProgressProvider repository={repository}>{children}</ProgressProvider>
    );
  }

  return { repository, wrapper: Wrapper };
}

test('shares progress across screens and saves rapid updates together', async () => {
  const { repository, wrapper } = createTestProvider();
  const saved = { vorkath: { killCount: 5, drops: { 21992: 1 } } };
  repository.load.mockResolvedValueOnce(saved);

  const { result } = await renderHook(
    () => ({ list: usePlayerProgress(), details: usePlayerProgress() }),
    { wrapper },
  );

  expect(result.current.list.playerProgress).toEqual(saved);
  expect(repository.save).not.toHaveBeenCalled();
  await act(() => {
    result.current.details.updateKillCount('vorkath');
    result.current.details.updateKillCount('vorkath');
    result.current.details.updateDrops('vorkath', 21992);
  });

  const updated = { vorkath: { killCount: 7, drops: { 21992: 2 } } };
  expect(result.current.list.playerProgress).toEqual(updated);
  expect(repository.save).toHaveBeenCalledTimes(1);
  expect(repository.save).toHaveBeenCalledWith(updated);
});

test('preserves stored progress when loading fails', async () => {
  const { repository, wrapper } = createTestProvider();
  repository.load.mockRejectedValueOnce(new Error('Read failed'));

  const { result } = await renderHook(usePlayerProgress, { wrapper });

  expect(result.current.storageError).toBeTruthy();
  expect(result.current.isReady).toBe(false);
  await act(() => result.current.updateKillCount('vorkath'));
  expect(repository.save).not.toHaveBeenCalled();
});

test('the next successful save includes unsaved edits and clears the error', async () => {
  const { repository, wrapper } = createTestProvider();
  repository.load.mockResolvedValueOnce({});
  repository.save.mockRejectedValueOnce(new Error('Storage full'));
  const { result } = await renderHook(usePlayerProgress, { wrapper });

  await act(() => result.current.updateKillCount('vorkath'));
  expect(result.current.storageError).toBeTruthy();
  expect(result.current.playerProgress.vorkath?.killCount).toBe(1);

  await act(() => result.current.updateDrops('vorkath', 21992));
  expect(repository.save).toHaveBeenLastCalledWith({
    vorkath: { killCount: 1, drops: { 21992: 1 } },
  });
  expect(result.current.storageError).toBeNull();
});
