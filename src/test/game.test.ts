import { describe, expect, it } from 'vitest';
import { THE_OFFICE_QUIZ } from '../quizzes/the-office';
import {
  comparisonFor,
  createQuizState,
  currentQuestion,
  currentRecord,
  nextQuestion,
  overrideCurrentAnswer,
  resultFor,
  scoreState,
  startQuiz,
  submitAnswer,
  tierFor,
} from '../quiz/game';
import type { QuizState } from '../types';

const QUIZ = THE_OFFICE_QUIZ;
const TOTAL = QUIZ.questions.length;

/** Submit an answer to the current question and advance to the next screen. */
function answerAndAdvance(state: QuizState, answer: string): QuizState {
  const { state: feedback } = submitAnswer(QUIZ, state, answer);
  return nextQuestion(QUIZ, feedback);
}

describe('quiz data', () => {
  it('has ten unique questions with prompts and answers', () => {
    expect(TOTAL).toBe(10);
    expect(new Set(QUIZ.questions.map((q) => q.id)).size).toBe(10);
    for (const q of QUIZ.questions) {
      expect(q.prompt.length).toBeGreaterThan(20);
      expect(q.prompt.endsWith('?')).toBe(true);
      expect(q.answer.length).toBeGreaterThan(0);
    }
  });
});

describe('quiz flow', () => {
  it('starts on the intro with no active question', () => {
    const state = createQuizState();
    expect(state.screen).toBe('intro');
    expect(currentQuestion(QUIZ, state)).toBeNull();
    expect(scoreState(state)).toBe(0);
  });

  it('begins on the first question', () => {
    const state = startQuiz();
    expect(state.screen).toBe('question');
    expect(state.index).toBe(0);
    expect(state.answers).toEqual([]);
    expect(currentQuestion(QUIZ, state)?.id).toBe(QUIZ.questions[0].id);
  });

  it('records a correct answer and moves to feedback', () => {
    const { state, record } = submitAnswer(QUIZ, startQuiz(), 'XFM');
    expect(state.screen).toBe('feedback');
    expect(record.correct).toBe(true);
    expect(record.passed).toBe(false);
    expect(record.overridden).toBe(false);
    expect(currentRecord(state)).toEqual(record);
    expect(scoreState(state)).toBe(1);
  });

  it('treats blank input as a pass', () => {
    const { state, record } = submitAnswer(QUIZ, startQuiz(), '   ');
    expect(record.correct).toBe(false);
    expect(record.passed).toBe(true);
    expect(record.response).toBe('');
    expect(scoreState(state)).toBe(0);
  });

  it('records a wrong answer without awarding a point', () => {
    const { state, record } = submitAnswer(QUIZ, startQuiz(), 'BBC Radio 1');
    expect(record.correct).toBe(false);
    expect(record.passed).toBe(false);
    expect(scoreState(state)).toBe(0);
  });

  it('lets the player override a wrong answer generously', () => {
    const { state: feedback } = submitAnswer(QUIZ, startQuiz(), 'xfm');
    expect(scoreState(feedback)).toBe(1);

    const second = nextQuestion(QUIZ, feedback);
    const { state: secondFeedback } = submitAnswer(QUIZ, second, 'Wernham Hogg');
    expect(scoreState(secondFeedback)).toBe(1);

    const overridden = overrideCurrentAnswer(secondFeedback);
    const record = currentRecord(overridden);
    expect(record?.correct).toBe(true);
    expect(record?.overridden).toBe(true);
    expect(scoreState(overridden)).toBe(2);
  });

  it('does not override a passed answer or an already correct answer', () => {
    const passed = submitAnswer(QUIZ, startQuiz(), '').state;
    expect(overrideCurrentAnswer(passed)).toBe(passed);

    const correct = submitAnswer(QUIZ, startQuiz(), 'xfm').state;
    expect(overrideCurrentAnswer(correct)).toBe(correct);
  });

  it('ignores override outside the feedback screen', () => {
    const state = startQuiz();
    expect(overrideCurrentAnswer(state)).toBe(state);
  });

  it('advances through all ten questions to the summary', () => {
    let state = startQuiz();

    for (let i = 0; i < TOTAL; i += 1) {
      state = answerAndAdvance(state, QUIZ.questions[i].answer);
      if (i < TOTAL - 1) {
        expect(state.screen).toBe('question');
        expect(state.index).toBe(i + 1);
      }
    }

    expect(state.screen).toBe('summary');
    expect(state.answers).toHaveLength(TOTAL);
    expect(currentQuestion(QUIZ, state)).toBeNull();

    const result = resultFor(QUIZ, state);
    expect(result.score).toBe(TOTAL);
    expect(result.total).toBe(TOTAL);
  });

  it('scores a mixed round with generous matching', () => {
    const responses = [
      'xfm', // correct
      '', // passed
      'leftenant', // correct
      'scotch eggs', // correct
      'psychology', // correct
      'florida', // correct
      'no idea', // wrong
      'entertainer', // correct
      'a foregone conclusion', // correct
      'botham', // correct
    ];

    let state = startQuiz();
    for (const response of responses) {
      state = answerAndAdvance(state, response);
    }

    expect(state.screen).toBe('summary');
    expect(resultFor(QUIZ, state).score).toBe(8);
    expect(resultFor(QUIZ, state).records.map((r) => r.correct)).toEqual([
      true,
      false,
      true,
      true,
      true,
      true,
      false,
      true,
      true,
      true,
    ]);
  });

  it('throws when submitting outside a question or advancing outside feedback', () => {
    expect(() => submitAnswer(QUIZ, createQuizState(), 'xfm')).toThrow();
    expect(() => nextQuestion(QUIZ, startQuiz())).toThrow();
  });
});

describe('tierFor', () => {
  it.each([
    [10, 'Perfect Round'],
    [9, 'Quiz Champion'],
    [8, 'Quiz Champion'],
    [7, 'Solid Round'],
    [6, 'Solid Round'],
    [5, 'Getting There'],
    [4, 'Getting There'],
    [3, 'Time for a Rewatch'],
    [0, 'Time for a Rewatch'],
  ])('score %i out of 10 gets "%s"', (score, title) => {
    expect(tierFor(score, 10).title).toBe(title);
  });

  it('works for quizzes with a different number of questions', () => {
    expect(tierFor(12, 12).title).toBe('Perfect Round');
    expect(tierFor(10, 12).title).toBe('Quiz Champion');
    expect(tierFor(9, 12).title).toBe('Solid Round');
    expect(tierFor(0, 0).title).toBe('Time for a Rewatch');
  });
});

describe('comparisonFor', () => {
  it('celebrates beating the expert', () => {
    const comparison = comparisonFor(9, 8, 'Jimi Famurewa', 10);
    expect(comparison.tone).toBe('win');
    expect(comparison.text).toContain("Jimi Famurewa's 8/10");
  });

  it('acknowledges matching the expert', () => {
    const comparison = comparisonFor(8, 8, 'Jimi Famurewa', 10);
    expect(comparison.tone).toBe('even');
    expect(comparison.text).toContain('matched');
  });

  it('reports the expert score when behind', () => {
    const comparison = comparisonFor(6, 8, 'Jimi Famurewa', 10);
    expect(comparison.tone).toBe('loss');
    expect(comparison.text).toContain("Jimi Famurewa scored 8/10");
  });
});
