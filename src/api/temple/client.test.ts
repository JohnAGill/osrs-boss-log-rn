import { getBosses, getItems } from './client';

function mockResponse(body: string, status = 200) {
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(new Response(body, { status }));
}

afterEach(() => {
  jest.restoreAllMocks();
});

test('formats the boss name while preserving the ID used for saved progress', async () => {
  mockResponse(JSON.stringify({ bosses: { abyssal_sire: [13262, 13265] } }));

  await expect(getBosses()).resolves.toEqual([
    { id: 'abyssal_sire', name: 'Abyssal Sire', dropIds: [13262, 13265] },
  ]);
});

test('maps item keys to numeric IDs', async () => {
  mockResponse(JSON.stringify({ items: { 21992: 'Vorki' } }));

  await expect(getItems()).resolves.toEqual([{ id: 21992, name: 'Vorki' }]);
});

test('reports the endpoint and status before parsing an HTTP error', async () => {
  mockResponse('Service unavailable', 503);

  await expect(getBosses()).rejects.toThrow(
    /categories\.php.*503|503.*categories\.php/,
  );
});

test('rejects invalid JSON', async () => {
  mockResponse('{');

  await expect(getItems()).rejects.toThrow();
});

test('rejects a nonnumeric drop in a boss list', async () => {
  mockResponse(JSON.stringify({ bosses: { vorkath: [21992, 'bad'] } }));

  await expect(getBosses()).rejects.toThrow();
});

test.each([{ items: { unknown: 'Vorki' } }, { items: { 21992: null } }])(
  'rejects a malformed item map %j',
  async (payload) => {
    mockResponse(JSON.stringify(payload));

    await expect(getItems()).rejects.toThrow();
  },
);
