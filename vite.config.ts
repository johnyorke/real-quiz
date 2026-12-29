import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { QUIZ_BASE_PATH } from './src/config';
import {
  DEFAULT_OG_IMAGE,
  applyMeta,
  landingMeta,
  quizMeta,
} from './src/meta';
import { QUIZZES, QUIZ_SLUGS } from './src/quizzes';

/**
 * Emits `/games/real-quiz/<slug>/index.html` for every registered quiz,
 * with page-specific title, description, canonical URL and Open Graph /
 * Twitter link-preview tags so shared links show the quiz, not just the
 * app shell. The landing page gets the same treatment.
 */
function quizPages(): Plugin {
  let outDir = 'dist';
  let publicDir = 'public';

  return {
    name: 'real-quiz-pages',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      publicDir = resolve(config.root, config.publicDir);
    },
    closeBundle() {
      const builtHtml = readFileSync(join(outDir, 'index.html'), 'utf8');

      const imageFor = (slug: string): string => {
        const specific = `og/${slug}.png`;
        return existsSync(join(publicDir, specific))
          ? specific
          : DEFAULT_OG_IMAGE;
      };

      writeFileSync(
        join(outDir, 'index.html'),
        applyMeta(builtHtml, landingMeta()),
      );

      for (const slug of QUIZ_SLUGS) {
        const quiz = QUIZZES[slug];
        if (quiz === undefined) {
          continue;
        }
        mkdirSync(join(outDir, slug), { recursive: true });
        writeFileSync(
          join(outDir, slug, 'index.html'),
          applyMeta(builtHtml, quizMeta(quiz, imageFor(slug))),
        );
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
