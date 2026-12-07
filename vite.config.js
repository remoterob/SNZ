import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  // Unit tests (Vitest). Scoped to tests/unit so it never picks up the
  // Playwright specs in tests/e2e.
  test: {
    include: ['tests/unit/**/*.test.{js,mjs,jsx}'],
    environment: 'node',
  },
})
