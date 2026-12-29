import type { Quiz } from '../types';
import { ELGAR_QUIZ } from './elgar';
import { ONLY_FOOLS_AND_HORSES_QUIZ } from './only-fools-and-horses';
import { THE_OFFICE_QUIZ } from './the-office';
import { TINTIN_QUIZ } from './tintin';

/**
 * Every quiz, keyed by its URL slug.
 *
 * To add a quiz: create `src/quizzes/<slug>.ts` exporting a `Quiz` with
 * `id: '<slug>'`, then register it below. The build emits
 * `/games/real-quiz/<slug>/` for every registered quiz automatically.
 */
export const QUIZZES: Record<string, Quiz> = {
  [ELGAR_QUIZ.id]: ELGAR_QUIZ,
  [TINTIN_QUIZ.id]: TINTIN_QUIZ,
  [ONLY_FOOLS_AND_HORSES_QUIZ.id]: ONLY_FOOLS_AND_HORSES_QUIZ,
  [THE_OFFICE_QUIZ.id]: THE_OFFICE_QUIZ,
};

export const QUIZ_SLUGS: string[] = Object.keys(QUIZZES);

function normaliseBase(base: string): string {
  return base.endsWith('/') ? base : `${base}/`;
}

/** Extract the first path segment after `base`, or null at the index itself. */
export function quizSlugFromPath(pathname: string, base: string): string | null {
  const prefix = normaliseBase(base);
  if (!pathname.startsWith(prefix)) {
    return null;
  }

  const segment = pathname.slice(prefix.length).split('/')[0] ?? '';
  if (segment.length === 0) {
    return null;
  }

  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function quizForSlug(slug: string | null): Quiz | null {
  if (slug === null || !Object.hasOwn(QUIZZES, slug)) {
    return null;
  }
  return QUIZZES[slug];
}

export function quizPath(slug: string, base: string): string {
  return `${normaliseBase(base)}${slug}/`;
}
