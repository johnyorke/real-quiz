import type {
  AnswerRecord,
  Comparison,
  Question,
  Quiz,
  QuizResult,
  QuizState,
  Tier,
} from '../types';
import { isAnswerCorrect } from './matcher';

export function createQuizState(): QuizState {
  return { screen: 'intro', index: 0, answers: [] };
}

export function startQuiz(): QuizState {
  return { screen: 'question', index: 0, answers: [] };
}

export function currentQuestion(quiz: Quiz, state: QuizState): Question | null {
  if (state.screen === 'intro' || state.screen === 'summary') {
    return null;
  }
  return quiz.questions[state.index] ?? null;
}

export function currentRecord(state: QuizState): AnswerRecord | null {
  return state.answers[state.answers.length - 1] ?? null;
}

export interface AnswerOutcome {
  state: QuizState;
  record: AnswerRecord;
}

/** Record an answer (or a pass, when the response is blank). */
export function submitAnswer(
  quiz: Quiz,
  state: QuizState,
  rawAnswer: string,
): AnswerOutcome {
  if (state.screen !== 'question') {
    throw new Error('Answers can only be submitted on a question');
  }

  const question = currentQuestion(quiz, state);
  if (question === null) {
    throw new Error('No question is active');
  }

  const response = rawAnswer.trim();
  const passed = response.length === 0;
  const correct = !passed && isAnswerCorrect(question, response);
  const record: AnswerRecord = {
    questionId: question.id,
    response,
    correct,
    passed,
    overridden: false,
  };

  return {
    state: {
      ...state,
      screen: 'feedback',
      answers: [...state.answers, record],
    },
    record,
  };
}

/** Let the player generously mark a wrong (but not passed) answer as correct. */
export function overrideCurrentAnswer(state: QuizState): QuizState {
  if (state.screen !== 'feedback') {
    return state;
  }

  const current = currentRecord(state);
  if (current === null || current.correct || current.passed) {
    return state;
  }

  const answers = state.answers.slice();
  answers[answers.length - 1] = {
    ...current,
    correct: true,
    overridden: true,
  };

  return { ...state, answers };
}

export function nextQuestion(quiz: Quiz, state: QuizState): QuizState {
  if (state.screen !== 'feedback') {
    throw new Error('Next is only available from feedback');
  }

  if (state.index + 1 >= quiz.questions.length) {
    return { ...state, screen: 'summary' };
  }

  return { ...state, screen: 'question', index: state.index + 1 };
}

export function scoreState(state: QuizState): number {
  return state.answers.filter((answer) => answer.correct).length;
}

export function resultFor(quiz: Quiz, state: QuizState): QuizResult {
  return {
    score: scoreState(state),
    total: quiz.questions.length,
    records: state.answers,
  };
}

const TIERS: Array<{ minRatio: number; tier: Tier }> = [
  {
    minRatio: 1,
    tier: {
      title: "World's Best Boss",
      line: "Perfect. You've completed it, mate.",
    },
  },
  {
    minRatio: 0.8,
    tier: {
      title: 'Quiz Night Champion',
      line: 'A Wernham Hogg masterclass. The black chair suits you.',
    },
  },
  {
    minRatio: 0.6,
    tier: {
      title: 'Regional Manager Material',
      line: 'A solid round. One more rewatch and the trophy is yours.',
    },
  },
  {
    minRatio: 0.4,
    tier: {
      title: 'Office Junior',
      line: "You know your way around Wernham Hogg, but there's room to grow.",
    },
  },
  {
    minRatio: 0,
    tier: {
      title: 'Work Experience',
      line: 'Time for a rewatch of the Christmas specials.',
    },
  },
];

export function tierFor(score: number, total: number): Tier {
  if (total <= 0) {
    return TIERS[TIERS.length - 1].tier;
  }

  const ratio = score / total;
  const match = TIERS.find((entry) => ratio >= entry.minRatio);
  return (match ?? TIERS[TIERS.length - 1]).tier;
}

export function comparisonFor(
  score: number,
  expertScore: number,
  expertName: string,
  total: number,
): Comparison {
  if (score > expertScore) {
    return {
      text: `You beat ${expertName}'s ${expertScore}/${total} in the black chair.`,
      tone: 'win',
    };
  }
  if (score === expertScore) {
    return {
      text: `You matched ${expertName}'s ${expertScore}/${total} in the black chair.`,
      tone: 'even',
    };
  }
  return {
    text: `${expertName} scored ${expertScore}/${total} in the black chair.`,
    tone: 'loss',
  };
}
