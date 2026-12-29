export interface Question {
  id: string;
  prompt: string;
  /** The answer as given on the show. */
  answer: string;
  /** Extra spellings and close-enough variants that should count. */
  accepted: string[];
}

export interface Quiz {
  id: string;
  subject: string;
  /** Optional intro copy; a generic line is generated when omitted. */
  intro?: string;
  source: string;
  /** The contestant whose round these questions came from. */
  expertName: string;
  expertScore: number;
  questions: Question[];
}

export interface AnswerRecord {
  questionId: string;
  response: string;
  correct: boolean;
  passed: boolean;
  overridden: boolean;
}

export type Screen = 'intro' | 'question' | 'feedback' | 'summary';

export interface QuizState {
  screen: Screen;
  index: number;
  answers: AnswerRecord[];
}

export interface QuizResult {
  score: number;
  total: number;
  records: AnswerRecord[];
}

export interface Tier {
  title: string;
  line: string;
}

export interface Comparison {
  text: string;
  tone: 'win' | 'even' | 'loss';
}
