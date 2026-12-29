import { describe, expect, it } from 'vitest';
import { ONLY_FOOLS_AND_HORSES_QUIZ } from '../quizzes/only-fools-and-horses';
import { THE_OFFICE_QUIZ } from '../quizzes/the-office';
import type { Question } from '../types';
import {
  canonicalAnswer,
  isAnswerCorrect,
  levenshtein,
  normalizeAnswer,
} from '../quiz/matcher';

function question(id: string): Question {
  const found = THE_OFFICE_QUIZ.questions.find((entry) => entry.id === id);
  if (found === undefined) {
    throw new Error(`Unknown question: ${id}`);
  }
  return found;
}

describe('normalizeAnswer', () => {
  it('lowercases and strips punctuation and accents', () => {
    expect(normalizeAnswer('  Café, THE!  ')).toBe('cafe the');
    expect(normalizeAnswer("It's")).toBe('its');
    expect(normalizeAnswer('Salt & Pepper')).toBe('salt and pepper');
  });
});

describe('canonicalAnswer', () => {
  it('removes filler lead-ins and leading articles', () => {
    expect(canonicalAnswer('The Dead Parrots')).toBe('dead parrots');
    expect(canonicalAnswer('A Scotch egg')).toBe('scotch egg');
    expect(canonicalAnswer('The answer is XFM')).toBe('xfm');
    expect(canonicalAnswer("I think it's Radio X")).toBe('radio x');
    expect(canonicalAnswer('It was Florida.')).toBe('florida');
  });

  it('keeps a lone article so it is not treated as meaningful', () => {
    expect(canonicalAnswer('the')).toBe('the');
  });
});

describe('levenshtein', () => {
  it('computes edit distance', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('same', 'same')).toBe(0);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('isAnswerCorrect — accepts generous answers', () => {
  const cases: Array<[string, string]> = [
    // 1. XFM
    ['radio-station', 'XFM'],
    ['radio-station', 'xfm'],
    ['radio-station', 'X FM'],
    ['radio-station', 'X.F.M.'],
    ['radio-station', 'Radio X'],
    ['radio-station', 'The XFM radio station'],
    // 2. The Dead Parrots
    ['quiz-night-team', 'The Dead Parrots'],
    ['quiz-night-team', 'dead parrots'],
    ['quiz-night-team', 'Dead Parrot'],
    ['quiz-night-team', 'parrots'],
    // 3. Lieutenant
    ['gareth-rank', 'Lieutenant'],
    ['gareth-rank', 'leftenant'],
    ['gareth-rank', 'Second Lieutenant'],
    ['gareth-rank', 'Lt.'],
    // 4. Scotch egg
    ['keith-food', 'Scotch egg'],
    ['keith-food', 'scotch eggs'],
    ['keith-food', 'a scotch egg'],
    // 5. Psychology
    ['tim-degree', 'Psychology'],
    ['tim-degree', 'psych'],
    ['tim-degree', 'a degree in psychology'],
    // 6. Florida
    ['dawn-lee-state', 'Florida'],
    ['dawn-lee-state', 'florida, usa'],
    // 7. Demarcation
    ['demarcation', 'Demarcation'],
    ['demarcation', 'demarkation'],
    ['demarcation', 'demarcation line'],
    // 8. Entertainer
    ['brent-third', 'Entertainer'],
    ['brent-third', 'an entertainer'],
    ['brent-third', 'entertain'],
    // 9. Foregone Conclusion
    ['brent-band', 'Foregone Conclusion'],
    ['brent-band', 'A Foregone Conclusion'],
    ['brent-band', 'forgone conclusion'],
    ['brent-band', 'foregone'],
    // 10. Ian Botham
    ['cricketer', 'Ian Botham'],
    ['cricketer', 'ian botham'],
    ['cricketer', 'Sir Ian Botham'],
    ['cricketer', 'Botham'],
    ['cricketer', 'Beefy'],
  ];

  it.each(cases)('%s accepts "%s"', (id, answer) => {
    expect(isAnswerCorrect(question(id), answer)).toBe(true);
  });

  it('ignores casing, whitespace, punctuation and filler lead-ins', () => {
    expect(isAnswerCorrect(question('cricketer'), '  SIR   ian   BOTHAM!! ')).toBe(
      true,
    );
    expect(isAnswerCorrect(question('gareth-rank'), 'The answer is leftenant')).toBe(
      true,
    );
    expect(isAnswerCorrect(question('brent-band'), "I think it's foregone conclusion")).toBe(
      true,
    );
  });
});

describe('isAnswerCorrect — rejects wrong or empty answers', () => {
  const wrong: Array<[string, string]> = [
    ['radio-station', 'BBC Radio 1'],
    ['radio-station', 'Absolute Radio'],
    ['radio-station', ''],
    ['radio-station', '   '],
    ['radio-station', 'the'],
    ['gareth-rank', 'Captain'],
    ['gareth-rank', 'Sergeant'],
    ['gareth-rank', 'Major'],
    ['keith-food', 'Sausage roll'],
    ['tim-degree', 'History'],
    ['dawn-lee-state', 'California'],
    ['dawn-lee-state', 'New York'],
    ['demarcation', 'Boundaries'],
    ['brent-third', 'Friend'],
    ['brent-third', 'Boss'],
    ['brent-band', 'Bad Influence'],
    ['cricketer', 'Kevin Pietersen'],
    ['cricketer', 'Andrew Flintoff'],
    ['quiz-night-team', 'The Office'],
  ];

  it.each(wrong)('%s rejects "%s"', (id, answer) => {
    expect(isAnswerCorrect(question(id), answer)).toBe(false);
  });
});

function ofahQuestion(id: string): Question {
  const found = ONLY_FOOLS_AND_HORSES_QUIZ.questions.find(
    (entry) => entry.id === id,
  );
  if (found === undefined) {
    throw new Error(`Unknown Only Fools question: ${id}`);
  }
  return found;
}

describe('isAnswerCorrect — Only Fools and Horses accepts generous answers', () => {
  const cases: Array<[string, string]> = [
    ['grandad-actor', 'Lennard Pearce'],
    ['grandad-actor', 'lennard pierce'],
    ['grandad-actor', 'Pearce'],
    ['margate-special', "The Jolly Boys' Outing"],
    ['margate-special', 'jolly boys outing'],
    ['margate-special', 'Jolly Boys'],
    ['touch-of-glass-lords', 'Ridgemere'],
    ['touch-of-glass-lords', 'Lord Ridgemere'],
    ['touch-of-glass-lords', 'Ridgemere Hall'],
    ['video-nasty-creature', 'Rhinoceros'],
    ['video-nasty-creature', 'rhino'],
    ['boycie-middle-name', 'Aubrey'],
    ['boycie-middle-name', 'Aubrey Boyce'],
    ['boycie-middle-name', 'Terence Aubrey Boyce'],
    ['pamela-actress', 'Wanda Ventham'],
    ['pamela-actress', 'Ventham'],
    ['marble-arch', 'Marble Arch'],
    ['marble-arch', 'Marble Arch at Dawn'],
    ['shakespeare-play', 'As You Like It'],
    ['shakespeare-play', 'as you like it'],
    ['trigger-medal', 'Councillor Murray'],
    ['trigger-medal', 'councilor murray'],
    ['trigger-medal', 'Murray'],
    ['goldrush', 'Goldrush'],
    ['goldrush', 'Gold Rush'],
    ['miami-open', 'Miami Open'],
    ['miami-open', 'Miami'],
    ['stolen-appliance', 'Microwave oven'],
    ['stolen-appliance', 'microwave'],
  ];

  it.each(cases)('%s accepts "%s"', (id, answer) => {
    expect(isAnswerCorrect(ofahQuestion(id), answer)).toBe(true);
  });

  const wrong: Array<[string, string]> = [
    ['grandad-actor', 'Buster Merryfield'],
    ['touch-of-glass-lords', 'Ridgeway'],
    ['video-nasty-creature', 'Lion'],
    ['boycie-middle-name', 'Boycie'],
    ['pamela-actress', 'Pamela'],
    ['marble-arch', 'Big Ben'],
    ['shakespeare-play', 'Macbeth'],
    ['trigger-medal', 'Trigger'],
    ['goldrush', 'Who Wants to Be a Millionaire'],
    ['miami-open', 'Wimbledon'],
    ['stolen-appliance', 'Toaster'],
  ];

  it.each(wrong)('%s rejects "%s"', (id, answer) => {
    expect(isAnswerCorrect(ofahQuestion(id), answer)).toBe(false);
  });
});
