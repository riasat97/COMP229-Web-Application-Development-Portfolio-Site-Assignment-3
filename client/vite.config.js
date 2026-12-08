import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
  server: {
    proxy: {
      '/api': process.env.E2E_API_ORIGIN || 'http://localhost:5000',
      '/auth': process.env.E2E_API_ORIGIN || 'http://localhost:5000',
    },
  },
})
