import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.js'],
    globalSetup: './test/startDatabase.js',
    env: { JWT_SECRET: 'test-secret' },
    hookTimeout: 30000,
  },
});
