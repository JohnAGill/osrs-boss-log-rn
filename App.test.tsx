import {
  fireEvent,
  renderRouter,
  screen,
  testRouter,
} from 'expo-router/testing-library';
import { getBosses, getItems } from './src/api/temple/client';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-haptics', () => ({ selectionAsync: async () => {} }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async () => null,
  setItem: async () => {},
}));
jest.mock('./src/api/temple/client');

beforeEach(() => {
  jest.mocked(getItems).mockResolvedValue([
    { id: 13262, name: 'Abyssal orphan' },
    { id: 13265, name: 'Abyssal dagger' },
  ]);
  jest.mocked(getBosses).mockResolvedValue([
    { id: 'vorkath', name: 'Vorkath', dropIds: [] },
    { id: 'abyssal_sire', name: 'Abyssal Sire', dropIds: [13262, 13265] },
  ]);
});

test('opens the selected boss and returns to the list', async () => {
  await renderRouter('./src/app');
  const boss = await screen.findByRole('button', { name: 'Abyssal Sire' });
  expect(screen.getByText('0%')).toBeVisible();

  await fireEvent.press(boss);
  expect(screen).toHavePathname('/boss/abyssal_sire');
  expect(screen.getByRole('header', { name: 'Abyssal Sire' })).toBeVisible();

  await fireEvent.press(screen.getByRole('button', { name: 'Add kill' }));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Abyssal orphan' }),
  );
  expect(screen.getByText('×1')).toBeVisible();
  expect(screen.getByText('1/2')).toBeVisible();

  await testRouter.back('/');
  expect(screen.getByRole('header', { name: 'Boss Log' })).toBeVisible();
  expect(screen.getByText('KC 1')).toBeVisible();
  expect(screen.getByText('50%')).toBeVisible();
});

test('only unique drops advance collection progress', async () => {
  await renderRouter('./src/app', { initialUrl: '/boss/abyssal_sire' });
  const orphan = await screen.findByRole('button', { name: 'Abyssal orphan' });
  await fireEvent.press(orphan);
  await fireEvent.press(orphan);
  expect(screen.getByText('×2')).toBeVisible();
  expect(screen.getByText('1/2')).toBeVisible();

  await fireEvent.press(screen.getByRole('button', { name: 'Abyssal dagger' }));
  expect(screen.getByText('2/2')).toBeVisible();

  await testRouter.back();
  expect(await screen.findByText('100%')).toBeVisible();
});

test('opens a boss directly and provides a way back to the list', async () => {
  await renderRouter('./src/app', { initialUrl: '/boss/vorkath' });
  expect(await screen.findByRole('header', { name: 'Vorkath' })).toBeVisible();
  expect(screen.queryByText('Collection log')).toBeNull();

  await testRouter.back();
  expect(screen).toHavePathname('/');
  expect(screen.getByRole('button', { name: 'Abyssal Sire' })).toBeVisible();
});

test('keeps kill tracking available when items fail to load', async () => {
  jest.mocked(getItems).mockRejectedValue(new Error('Items unavailable'));
  await renderRouter('./src/app', { initialUrl: '/boss/abyssal_sire' });

  const message = await screen.findByText(
    'Couldn’t load items.',
    {},
    { timeout: 10000 },
  );
  expect(message).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Add kill' }));
  expect(screen.getByText('Kill count 1')).toBeVisible();
});
