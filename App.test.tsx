import {
  fireEvent,
  renderRouter,
  screen,
  testRouter,
} from 'expo-router/testing-library';

jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));
jest.mock('expo-haptics', () => ({ selectionAsync: async () => {} }));
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async () => null,
  setItem: async () => {},
}));
jest.mock('./src/data/getItemData', () => ({
  getItemData: async () => [{ id: 13262, name: 'Abyssal orphan' }],
}));
jest.mock('./src/data/getBossData', () => ({
  getBossData: async () => [
    { id: 'vorkath', name: 'Vorkath', dropIds: [] },
    { id: 'abyssal_sire', name: 'Abyssal Sire', dropIds: [13262] },
  ],
}));

test('opens the selected boss and returns to the list', async () => {
  await renderRouter('./src/app');
  const boss = await screen.findByRole('button', { name: 'Abyssal Sire' });

  await fireEvent.press(boss);
  expect(screen).toHavePathname('/boss/abyssal_sire');
  expect(screen.getByRole('header', { name: 'Abyssal Sire' })).toBeVisible();

  await fireEvent.press(screen.getByRole('button', { name: 'Add kill' }));
  await fireEvent.press(
    await screen.findByRole('button', { name: 'Abyssal orphan' }),
  );
  expect(screen.getByText('×1')).toBeVisible();

  await testRouter.back('/');
  expect(screen.getByRole('header', { name: 'Boss Log' })).toBeVisible();
  expect(screen.getByText('KC 1')).toBeVisible();
});

test('opens a boss directly and provides a way back to the list', async () => {
  await renderRouter('./src/app', { initialUrl: '/boss/vorkath' });
  expect(await screen.findByRole('header', { name: 'Vorkath' })).toBeVisible();

  await testRouter.back();
  expect(screen).toHavePathname('/');
  expect(screen.getByRole('button', { name: 'Abyssal Sire' })).toBeVisible();
});
