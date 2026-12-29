import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { QUIZ_BASE_PATH } from './src/config';
import { QUIZ_SLUGS } from './src/quizzes';

/**
 * Emits a copy of the built index.html at `<slug>/index.html` for every
 * registered quiz, so `/games/real-quiz/<slug>/` works as a real page
 * alongside the `/games/real-quiz/` index.
 */
function quizPages(): Plugin {
  let outDir = 'dist';

  return {
    name: 'real-quiz-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const html = readFileSync(join(outDir, 'index.html'));
      for (const slug of QUIZ_SLUGS) {
        mkdirSync(join(outDir, slug), { recursive: true });
        writeFileSync(join(outDir, slug, 'index.html'), html);
      }
    },
  };
}

export default defineConfig({
  base: QUIZ_BASE_PATH,
  plugins: [quizPages()],
  test: {
    include: ['src/test/**/*.test.ts'],
  },
});
