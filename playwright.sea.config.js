import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/e2e',
  testMatch: 'sea-temperature-access.spec.js',
  use: { baseURL: 'http://localhost:3110', browserName: 'chromium' },
  webServer: {
    command: 'npx vite --port 3110 --strictPort',
    url: 'http://localhost:3110',
    env: { VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_ANON_KEY: 'test-anon-key' },
  },
})
