import { defineConfig, devices } from '@playwright/test';
import { createServer } from 'node:net';

// Playwright needs the URL up front for `webServer.url` and `use.baseURL`, so ask the kernel for a free port before
// `defineConfig` rather than hardcoding one: a fixed port lets a second run on the same machine, or a stray
// `pnpm preview` left over from screenshots, collide on it. `--strictPort` below keeps that collision loud rather than
// letting Vite drift onto a port Playwright is not watching.
//
// Cache the port on `process.env` because Playwright re-imports this config in each worker it forks; without the cache
// each re-import would run the probe again and the workers would reach for a different port than the webServer bound.
// The webServer command and the workers both inherit the parent environment, so one lookup settles both.
const port = (process.env['PLAYWRIGHT_E2E_PORT'] ??= await new Promise<string>((resolve, reject) => {
  const probe = createServer();
  probe.on('error', reject);
  probe.listen(0, () => {
    const { port } = probe.address() as { port: number };
    probe.close(() => resolve(String(port)));
  });
}));

const url = `http://localhost:${port}/`;

// A directory of its own, since a build empties the one it writes to: sharing the live site's would swap the fixture
// into what `pnpm preview` serves, and sharing `lint:html`'s would let a lint empty this one while a run serves it.
const OUT_DIR = 'dist/e2e';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: url,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: devices['Desktop Chrome'],
    },
  ],
  webServer: {
    command: [
      `pnpm build fixtures/repos.json --outDir ${OUT_DIR}`,
      `pnpm preview --outDir ${OUT_DIR} --port ${new URL(url).port} --strictPort`,
    ].join(' && '),
    url,
  },
});
