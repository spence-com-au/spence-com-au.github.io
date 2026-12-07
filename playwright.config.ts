import { rmSync } from 'node:fs';

import { defineConfig, devices } from '@playwright/test';

// A directory of its own, since a build empties the one it writes to: sharing the live site's would swap the fixture
// into what `pnpm preview` serves, sharing `lint:html`'s would let a lint empty this one while a run serves it, and
// sharing another run's would empty it under that run's preview. Workers re-import this config under PIDs of their own,
// so only the runner, which builds and serves it, names a directory that exists to remove.
const OUT_DIR = `dist/e2e/${process.pid}`;

process.once('exit', () => rmSync(OUT_DIR, { force: true, recursive: true }));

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
  // and re-import this config. `--bypass-lock` lets it start beside another `vite preview` of this project, such as one
  // serving the site for screenshots, which Vite refuses by default even though each serves its own directory and port.
  webServer: {
    command: [
      `pnpm build fixtures/repos.json --outDir ${OUT_DIR}`,
      `pnpm preview --bypass-lock --outDir ${OUT_DIR} --port 0`,
    ].join(' && '),
    wait: {
      stdout: /Local:\s+http:\/\/localhost:(?<playwright_e2e_port>\d+)/,
    },
  },
});
