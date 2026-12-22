import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    name: '@brickle/api-reference',
    environment: 'node',
    include: ['lib/**/*.test.ts']
  }
})
