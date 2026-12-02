# CLAUDE.md

- **Serve a branch for its screenshots with `pnpm fetch:repos`, `pnpm build` and `pnpm preview`, in that order.** The
  first lists the live repos into `repos.json`, which the build reads before anything else and fails without. `master`
  is served at https://spence.com.au, where its screenshots come from.
- **The built site ships no React.** `scripts/build.ts` server-renders the page through Vite's `runnerImport`, and
  `vite.config.ts` injects `src/dev.tsx` only under `vite serve`, so client-side behaviour exists only on the dev server
  and inside the Terminal card's own interactivity.
