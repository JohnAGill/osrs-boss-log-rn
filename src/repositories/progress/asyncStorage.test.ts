import AsyncStorage from '@react-native-async-storage/async-storage';
import { asyncStorageProgressRepository as repository } from './asyncStorage';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);

const key = 'player-progress';

beforeEach(() => AsyncStorage.clear());

test('starts with empty progress when there is no save', async () => {
  await expect(repository.load()).resolves.toEqual({});
});

test('saves and reloads kill counts and drop quantities', async () => {
  const progress = { vorkath: { killCount: 12, drops: { 21992: 2 } } };

  await repository.save(progress);

  await expect(AsyncStorage.getItem(key)).resolves.toBe(
    JSON.stringify(progress),
  );
  await expect(repository.load()).resolves.toEqual(progress);
});

test.each([
  ['invalid JSON', '{'],
  ['a stored JSON null', 'null'],
  ['a null boss entry', '{"vorkath":null}'],
  ['a missing drop map', '{"vorkath":{"killCount":12}}'],
  ['a string kill count', '{"vorkath":{"killCount":"5","drops":{}}}'],
  [
    'a negative drop count',
    '{"vorkath":{"killCount":12,"drops":{"21992":-1}}}',
  ],
  ['a nonnumeric item ID', '{"vorkath":{"killCount":12,"drops":{"vorki":1}}}'],
])('rejects %s without replacing the save', async (_, saved) => {
  await AsyncStorage.setItem(key, saved);

  await expect(repository.load()).rejects.toThrow();
  await expect(AsyncStorage.getItem(key)).resolves.toBe(saved);
});

test('propagates storage read failures instead of starting from scratch', async () => {
  const error = new Error('Read failed');
  jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(error);

  await expect(repository.load()).rejects.toBe(error);
});

test('reports a failed save and preserves the previous progress', async () => {
  const progress = { vorkath: { killCount: 12, drops: {} } };
  await repository.save(progress);
  const error = new Error('Storage full');
  jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(error);

  await expect(repository.save({})).rejects.toBe(error);
  await expect(repository.load()).resolves.toEqual(progress);
});
