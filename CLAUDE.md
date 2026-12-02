# CLAUDE.md

- **Serve a branch for its screenshots with `pnpm fetch:repos`, `pnpm build` and `pnpm preview`, in that order.** The
  first lists the live repos into `repos.json`, which the build reads before anything else and fails without. `master`
  is served at https://spence.com.au, where its screenshots come from.
- **The built site ships no React.** `scripts/build.ts` server-renders the page through Vite's `runnerImport`, and the
  page's client behaviour is the plain-TS modules `index.html` loads (`src/android.ts`, `src/scheme.ts`,
  `src/shell.ts`). `src/dev.tsx` only runs under `vite serve`, where it renders the React app from the fixture into the
  empty `#root` and then rewires those three modules to the DOM it drew.
