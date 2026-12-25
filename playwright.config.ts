import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Tests the built site. Set PLAYWRIGHT_BASE_URL to use a preview that is already running.
const running = process.env.PLAYWRIGHT_BASE_URL;
const installed = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ?? '/usr/bin/chromium';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 45_000,
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: running ?? 'http://127.0.0.1:4321',
    permissions: ['clipboard-read', 'clipboard-write'],
    screenshot: 'only-on-failure',
    // Prefer the browser of the system, so that nothing has to be downloaded.
    launchOptions: existsSync(installed) ? { executablePath: installed } : {},
  },
  webServer: running ? undefined : {
    command: 'npm run preview -- --port 4321 --ignore-lock',
    url: 'http://127.0.0.1:4321',
    timeout: 60_000,
  },
});
