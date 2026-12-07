import { defineConfig, devices } from '@playwright/test';

// A directory of its own, since a build empties the one it writes to: sharing the live site's would swap the fixture
// into what `pnpm preview` serves, and sharing `lint:html`'s would let a lint empty this one while a run serves it.
const OUT_DIR = 'dist/e2e';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${process.env['PLAYWRIGHT_E2E_PORT']}/`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: devices['Desktop Chrome'],
    },
  ],

  // Take the port the kernel hands out rather than hardcoding one, so two e2e runs on the same machine do not collide
  // on it. `--port 0` asks Vite for a free ephemeral port, and Playwright writes each named capture from `wait.stdout`
  // into `process.env` under the uppercased key — `baseURL` above reads it in the workers, which fork after the match
  // and re-import this config.
  webServer: {
    command: [`pnpm build fixtures/repos.json --outDir ${OUT_DIR}`, `pnpm preview --outDir ${OUT_DIR} --port 0`].join(
      ' && ',
    ),
    wait: {
      stdout: /Local:\s+http:\/\/localhost:(?<playwright_e2e_port>\d+)/,
    },
  },
});
