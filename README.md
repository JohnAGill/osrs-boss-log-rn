# Boss Log

An Expo and TypeScript starter for an Old School RuneScape boss tracker.

Use Node.js 24 and npm. From this directory, run

```sh
npm ci
npm start
```

Scan the QR code with Expo Go, or press `w` for the browser.

Expo Router loads the stack and shared providers from `src/app/_layout.tsx`.
The list lives in `src/app/index.tsx`. Tapping a boss opens
`src/app/boss/[id].tsx` with its catalogue ID. `App.test.tsx` tests both routes.

- `npm run check` runs ESLint, Prettier, TypeScript and Jest.
- `npm run format` applies Prettier.
- `npm test -- --watchAll` reruns tests as you edit.
