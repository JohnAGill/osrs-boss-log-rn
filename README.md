# Boss Log

Track Old School RuneScape boss kills, drops and collection log progress. Built with React Native, Expo and TypeScript.

## Run locally

Use Node.js 24 and npm. From the project directory, run

```sh
npm ci
npm start
```

Scan the QR code with Expo Go or press `w` for the web app. The catalogue loads from TempleOSRS over the network. Progress stays on the device. There's no account or backend to set up.

To see how progress works, open a boss and tap the same drop twice. The quantity reaches ×2, but only one collection slot fills. Go back to see the percentage on the boss list.

## Architectural decisions and trade-offs

The first version used a few functions in a React Context provider and saved directly to AsyncStorage. For two screens and two actions, that's how I'd normally approach it.

I took the refactor further for this sample to show how I'd separate responsibilities as the app grew. Introducing a reducer, a repository interface and dependency injection all at once would probably be overengineering for a tracker this small. The clearest benefit was how easily I could simulate storage failures in tests.

### Where the API ends

TanStack Query caches [bosses](src/hooks/useBosses.ts) and [items](src/hooks/useItems.ts) separately. The list only needs bosses. If item names fail to load on the details screen, the player can still record kills.

I'd normally keep formatting alongside the request until I needed to reuse it. One conversion had already crept into the UI, though. Temple sends item IDs as JSON object keys, so the details screen had to call `Number(item.id)` to match them against a boss's drops.

The [mappers](src/api/temple/mappers.ts) now convert those keys once. The app's [domain models](src/domain/catalogue/types.ts) use numeric item IDs and keep boss IDs separate from display names. Changing how we display `abyssal_sire` leaves navigation and saved progress intact.

TypeScript can't verify what Temple sent or what an older app version saved. Both the [API client](src/api/temple/client.ts) and the [storage repository](src/repositories/progress/asyncStorage.ts) validate incoming data at runtime. These checks catch malformed data, though valid data can still be out of date.

### What changes when a player taps a drop

The [progress provider](src/context/progress.tsx) shares kill counts and drop quantities across screens. Search stays local to the list, which filters the current catalogue as the player types.

The original context helpers already updated progress immutably. Extracting a [reducer](src/domain/progress/reducer.ts) adds a step between a tap and the update, but lets me [test the rules](src/domain/progress/reducer.test.ts) without rendering React. For example, logging a drop before the first kill should leave the kill count at zero.

I'd usually calculate completion in a context helper too. Here both screens use standalone [selectors](src/domain/progress/selectors.ts) that take a boss and the player's progress as arguments. Owning four of five distinct drops gives 80% completion, regardless of duplicates. Deriving that figure from the current drop list means there's no saved percentage to keep in sync.

### Why local storage is enough

I choose storage based on how I expect the product to be used over its lifetime. AsyncStorage suits one player on one device. I wouldn't introduce an interface solely to make it easier to switch providers someday.

The [repository interface](src/domain/progress/repository.ts) exposes just `load` and `save`. The [root layout](src/app/_layout.tsx) passes the AsyncStorage implementation as a prop. The [provider tests](src/context/progress.test.tsx) pass in a repository that fails on the first save and succeeds on the next.

The provider queues writes in order and handles read and write failures differently.

- A missing save starts an empty log. If an existing save can't be read or validated, editing stays disabled so an empty log can't overwrite it.
- If a write fails, the edit stays visible in memory. The next successful save includes it. Closing the app before then can lose that edit.

## When I'd change the design

If players needed to sync across devices, I'd design for that from the outset. I'd consider Firebase's Cloud Firestore for document-based sync or PostgreSQL behind an API for relational data and reporting. Either way, I'd need to decide how to identify players and reconcile conflicting edits.

If many clients were fetching the same catalogue, I'd consider a small backend that validates and combines Temple's responses, shares a cache and handles retries. For this app, calling Temple directly saves me a service to deploy and maintain.

## Tests and tooling

`npm run check` runs ESLint, Prettier, TypeScript and Jest. Use `npm test -- --watchAll` while editing and `npm run format` to apply Prettier.

The [selector tests](src/domain/progress/selectors.test.ts) cover the collection rules and search. [App.test.tsx](App.test.tsx) exercises the same duplicate-drop example through both screens, including the return trip to the list.
