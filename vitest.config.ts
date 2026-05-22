import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/e2e/**/*.test.ts'],
    exclude: ['**/*.spec.ts'],
    environment: 'node',
    hookTimeout: 60_000,
    testTimeout: 60_000
  }
});
