import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/games/big-quiz/the-office/',
  test: {
    include: ['src/test/**/*.test.ts'],
  },
});
