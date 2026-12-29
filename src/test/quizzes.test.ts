import { describe, expect, it } from 'vitest';
import { QUIZ_BASE_PATH } from '../config';
import {
  QUIZZES,
  QUIZ_SLUGS,
  quizForSlug,
  quizPath,
  quizSlugFromPath,
} from '../quizzes';

describe('quiz registry', () => {
  it('registers the-office under its id', () => {
    expect(QUIZ_SLUGS).toContain('the-office');
    expect(QUIZZES['the-office']?.id).toBe('the-office');
  });

  it('gives every quiz a URL-safe slug matching its key', () => {
    for (const slug of QUIZ_SLUGS) {
      const quiz = QUIZZES[slug];
      expect(quiz).toBeDefined();
      expect(quiz?.id).toBe(slug);
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('builds quiz URLs under the base path', () => {
    expect(quizPath('the-office', QUIZ_BASE_PATH)).toBe(
      '/games/real-quiz/the-office/',
    );
    expect(quizPath('foo', '/games/real-quiz')).toBe('/games/real-quiz/foo/');
  });

  it('reads the quiz slug from the pathname', () => {
    expect(quizSlugFromPath('/games/real-quiz/the-office/', QUIZ_BASE_PATH)).toBe(
      'the-office',
    );
    expect(quizSlugFromPath('/games/real-quiz/the-office', QUIZ_BASE_PATH)).toBe(
      'the-office',
    );
    expect(quizSlugFromPath('/games/real-quiz/foo/extra', QUIZ_BASE_PATH)).toBe(
      'foo',
    );
    expect(quizSlugFromPath('/games/real-quiz/', QUIZ_BASE_PATH)).toBeNull();
    expect(quizSlugFromPath('/games/real-quiz', QUIZ_BASE_PATH)).toBeNull();
    expect(quizSlugFromPath('/games/other/foo/', QUIZ_BASE_PATH)).toBeNull();
  });

  it('looks up registered quizzes and rejects unknown slugs', () => {
    expect(quizForSlug('the-office')?.subject).toBe('The Office');
    expect(quizForSlug('foo')).toBeNull();
    expect(quizForSlug(null)).toBeNull();
    expect(quizForSlug('toString')).toBeNull();
  });
});
