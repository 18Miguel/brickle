import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@lib': fileURLToPath(new URL('./lib', import.meta.url)),
      '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
      '@test': fileURLToPath(new URL('./test', import.meta.url)),
      '@tools': fileURLToPath(new URL('./tools', import.meta.url))
    }
  },
  test: {
    name: '@brickle/react',
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['lib/**/*.test.{ts,tsx}', 'shared/**/*.test.{ts,tsx}'],
    clearMocks: true
  }
})
