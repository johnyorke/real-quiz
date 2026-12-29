import { describe, expect, it } from 'vitest';
import { QUIZ_BASE_PATH } from '../config';
import { isAnswerCorrect } from '../quiz/matcher';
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

  it('registers only-fools-and-horses under its id', () => {
    expect(QUIZ_SLUGS).toContain('only-fools-and-horses');
    expect(QUIZZES['only-fools-and-horses']?.id).toBe('only-fools-and-horses');
  });

  it('registers tintin under its id', () => {
    expect(QUIZ_SLUGS).toContain('tintin');
    expect(QUIZZES['tintin']?.id).toBe('tintin');
  });

  it('registers elgar under its id', () => {
    expect(QUIZ_SLUGS).toContain('elgar');
    expect(QUIZZES['elgar']?.id).toBe('elgar');
  });

  it('gives every quiz a URL-safe slug matching its key', () => {
    for (const slug of QUIZ_SLUGS) {
      const quiz = QUIZZES[slug];
      expect(quiz).toBeDefined();
      expect(quiz?.id).toBe(slug);
      expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('gives every quiz well-formed questions', () => {
    for (const quiz of Object.values(QUIZZES)) {
      expect(quiz.questions.length).toBeGreaterThan(0);
      expect(quiz.expertScore).toBeGreaterThanOrEqual(0);
      expect(quiz.expertScore).toBeLessThanOrEqual(quiz.questions.length);
      expect(new Set(quiz.questions.map((q) => q.id)).size).toBe(
        quiz.questions.length,
      );
      for (const q of quiz.questions) {
        expect(q.prompt.length).toBeGreaterThan(20);
        expect(q.prompt.endsWith('?')).toBe(true);
        expect(q.answer.length).toBeGreaterThan(0);
        expect(q.accepted).toContain(q.answer);
      }
    }
  });

  it('accepts the official answer to every question', () => {
    for (const quiz of Object.values(QUIZZES)) {
      for (const q of quiz.questions) {
        expect(
          isAnswerCorrect(q, q.answer),
          `${quiz.id}: ${q.id} should accept "${q.answer}"`,
        ).toBe(true);
      }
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
    expect(quizForSlug('only-fools-and-horses')?.subject).toBe(
      'Only Fools and Horses',
    );
    expect(quizForSlug('tintin')?.subject).toBe('The Tintin Books of Hergé');
    expect(quizForSlug('elgar')?.subject).toBe('Sir Edward Elgar');
    expect(quizForSlug('foo')).toBeNull();
    expect(quizForSlug(null)).toBeNull();
    expect(quizForSlug('toString')).toBeNull();
  });
});
