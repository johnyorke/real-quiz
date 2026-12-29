import { describe, expect, it } from 'vitest';
import { ELGAR_QUIZ } from '../quizzes/elgar';
import { ONLY_FOOLS_AND_HORSES_QUIZ } from '../quizzes/only-fools-and-horses';
import { THE_OFFICE_QUIZ } from '../quizzes/the-office';
import { TINTIN_QUIZ } from '../quizzes/tintin';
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

function tintinQuestion(id: string): Question {
  const found = TINTIN_QUIZ.questions.find((entry) => entry.id === id);
  if (found === undefined) {
    throw new Error(`Unknown Tintin question: ${id}`);
  }
  return found;
}

describe('isAnswerCorrect — Tintin accepts generous answers', () => {
  const cases: Array<[string, string]> = [
    ['cosmos-pictures', 'Rastapopoulos'],
    ['cosmos-pictures', 'rastapopoulos'],
    ['cosmos-pictures', 'Rastapopulos'],
    ['cosmos-pictures', 'Roberto Rastapopoulos'],
    ['black-island-assistant', 'Bob de Moor'],
    ['black-island-assistant', 'bob de moor'],
    ['black-island-assistant', 'De Moor'],
    ['black-island-assistant', 'Bob DeMoor'],
    ['black-island-assistant', 'Robert de Moor'],
    ['publisher-1952', 'Casterman'],
    ['publisher-1952', 'casterman'],
    ['publisher-1952', 'Éditions Casterman'],
    ['peruvian-orange-seller', 'Zorrino'],
    ['peruvian-orange-seller', 'zorino'],
    ['destination-moon-landmark', "Nelson's Column"],
    ['destination-moon-landmark', 'nelsons column'],
    ['destination-moon-landmark', 'Nelson Column'],
    ['destination-moon-landmark', 'Nelson’s Column'],
    ['blue-lotus-society', 'Sons of the Dragon'],
    ['blue-lotus-society', 'sons of the dragon'],
    ['blue-lotus-society', 'The Sons of the Dragon'],
    ['blue-lotus-society', 'Sons of Dragon'],
    ['klow-dinosaur', 'Diplodocus'],
    ['klow-dinosaur', 'diplodocus'],
    ['klow-dinosaur', 'a diplodocus'],
    ['land-of-black-gold-radio', 'Radio Luxembourg'],
    ['land-of-black-gold-radio', 'radio luxembourg'],
    ['land-of-black-gold-radio', 'Luxembourg'],
    ['land-of-black-gold-radio', 'Radio Luxemburg'],
    ['sir-francis-king', 'Charles II'],
    ['sir-francis-king', 'charles ii'],
    ['sir-francis-king', 'Charles the Second'],
    ['sir-francis-king', 'King Charles II'],
    ['black-island-goat', 'Goat'],
    ['black-island-goat', 'goat'],
    ['black-island-goat', 'a goat'],
    ['black-island-goat', 'Billy goat'],
    ['explorers-on-the-moon', 'Sea of Nectar'],
    ['explorers-on-the-moon', 'sea of nectar'],
    ['explorers-on-the-moon', 'The Sea of Nectar'],
    ['explorers-on-the-moon', 'Mare Nectaris'],
  ];

  it.each(cases)('%s accepts "%s"', (id, answer) => {
    expect(isAnswerCorrect(tintinQuestion(id), answer)).toBe(true);
  });

  const wrong: Array<[string, string]> = [
    ['cosmos-pictures', 'Cosmos Pictures'],
    ['cosmos-pictures', 'Haddock'],
    ['black-island-assistant', 'Hergé'],
    ['publisher-1952', 'Methuen'],
    ['publisher-1952', 'Penguin'],
    ['peruvian-orange-seller', 'Snowy'],
    ['destination-moon-landmark', 'Eiffel Tower'],
    ['destination-moon-landmark', 'Big Ben'],
    ['blue-lotus-society', 'Brothers of the Dragon'],
    ['blue-lotus-society', 'Mitsuhirato'],
    ['klow-dinosaur', 'Brontosaurus'],
    ['klow-dinosaur', 'Stegosaurus'],
    ['land-of-black-gold-radio', 'BBC Radio 4'],
    ['land-of-black-gold-radio', 'Radio Monte Carlo'],
    ['sir-francis-king', 'Henry VIII'],
    ['sir-francis-king', 'James II'],
    ['black-island-goat', 'Sheep'],
    ['black-island-goat', 'Cow'],
    ['explorers-on-the-moon', 'Sea of Tranquility'],
    ['explorers-on-the-moon', 'Sea of Serenity'],
  ];

  it.each(wrong)('%s rejects "%s"', (id, answer) => {
    expect(isAnswerCorrect(tintinQuestion(id), answer)).toBe(false);
  });

  it("reproduces James Clayton's 7/11 on-air round", () => {
    const onAirAnswers = [
      'Rastapopoulos', // correct
      'Bob de Moor', // correct
      'Methuen', // wrong — Casterman
      'Zorrino', // correct
      'Eiffel Tower', // wrong — Nelson's Column
      'Brothers of the Dragon', // wrong — Sons of the Dragon
      'Brontosaurus', // wrong — Diplodocus
      'Radio Luxembourg', // correct
      'Charles II', // correct
      'Goat', // correct
      'Sea of Nectar', // correct
    ];

    expect(onAirAnswers).toHaveLength(TINTIN_QUIZ.questions.length);
    const correct = TINTIN_QUIZ.questions.filter((q, index) =>
      isAnswerCorrect(q, onAirAnswers[index] ?? ''),
    );
    expect(correct).toHaveLength(TINTIN_QUIZ.expertScore);
    expect(correct).toHaveLength(7);
  });
});

function elgarQuestion(id: string): Question {
  const found = ELGAR_QUIZ.questions.find((entry) => entry.id === id);
  if (found === undefined) {
    throw new Error(`Unknown Elgar question: ${id}`);
  }
  return found;
}

describe('isAnswerCorrect — Elgar accepts generous answers', () => {
  const cases: Array<[string, string]> = [
    ['broadheath', 'Broadheath'],
    ['broadheath', 'broadheath'],
    ['broadheath', 'Lower Broadheath'],
    ['broadheath', 'Broad Heath'],
    ['pollitzer', 'Adolf Pollitzer'],
    ['pollitzer', 'Pollitzer'],
    ['pollitzer', 'pollitzer'],
    ['pollitzer', 'Adolph Pollitzer'],
    ['pollitzer', 'Politzer'],
    ['salut-damour', "Salut d'Amour"],
    ['salut-damour', 'salut damour'],
    ['salut-damour', "Salut d Amour"],
    ['salut-damour', 'Salut'],
    ['salut-damour', "Salut, d'Amour!"],
    ['nimrod', 'Nimrod'],
    ['nimrod', 'nimrod'],
    ['nimrod', 'Variation IX'],
    ['nimrod', 'Variation 9'],
    ['gerontius-conductor', 'Hans Richter'],
    ['gerontius-conductor', 'Richter'],
    ['gerontius-conductor', 'richter'],
    ['sanguine-fan', 'The Sanguine Fan'],
    ['sanguine-fan', 'Sanguine Fan'],
    ['sanguine-fan', 'sanguine fan'],
    ['land-of-hope-and-glory', 'A. C. Benson'],
    ['land-of-hope-and-glory', 'AC Benson'],
    ['land-of-hope-and-glory', 'Arthur Benson'],
    ['land-of-hope-and-glory', 'Arthur Christopher Benson'],
    ['land-of-hope-and-glory', 'Benson'],
    ['the-ark', 'The Ark'],
    ['the-ark', 'ark'],
    ['the-ark', 'Ark'],
    ['arthur', 'Arthur'],
    ['arthur', 'arthur'],
    ['arthur', 'Arthur: A Tragedy'],
    ['satanford', 'Satanford'],
    ['satanford', 'satanford'],
    ['satanford', 'Satan Ford'],
    ['menuhin', 'Yehudi Menuhin'],
    ['menuhin', 'Menuhin'],
    ['menuhin', 'menuhin'],
    ['menuhin', 'Yehudi'],
    ['cello-concerto', 'Cello Concerto'],
    ['cello-concerto', 'The Cello Concerto'],
    ['cello-concerto', 'Elgar Cello Concerto'],
    ['cello-concerto', 'Cello Concerto in E minor'],
    ['cello-concerto', 'Cello'],
    ['cello-concerto', "Elgar's Cello Concerto"],
  ];

  it.each(cases)('%s accepts "%s"', (id, answer) => {
    expect(isAnswerCorrect(elgarQuestion(id), answer)).toBe(true);
  });

  const wrong: Array<[string, string]> = [
    ['broadheath', 'Worcester'],
    ['broadheath', 'Hereford'],
    ['pollitzer', 'Paganini'],
    ['pollitzer', 'Szigeti'],
    ['salut-damour', 'Liebesgruss'],
    ['salut-damour', "Love's Greeting"],
    ['nimrod', 'Jaeger'],
    ['nimrod', 'Enigma'],
    ['gerontius-conductor', 'Coates'],
    ['gerontius-conductor', 'Adrian Boult'],
    ['gerontius-conductor', 'Stanford'],
    ['sanguine-fan', 'Spanish Lady'],
    ['sanguine-fan', 'The Spanish Lady'],
    ['sanguine-fan', 'Pan and Echo'],
    ['land-of-hope-and-glory', 'Elgar'],
    ['land-of-hope-and-glory', 'Pomp and Circumstance'],
    ['land-of-hope-and-glory', 'Parry'],
    ['the-ark', 'The Shed'],
    ['the-ark', 'The Cave'],
    ['the-ark', 'Laboratory'],
    ['arthur', 'For The Fallen'],
    ['arthur', 'For the Fallen'],
    ['arthur', 'Binyon'],
    ['satanford', 'Beelzebub'],
    ['satanford', 'Mephistopheles'],
    ['menuhin', 'Heifetz'],
    ['menuhin', 'Kreisler'],
    ['menuhin', 'Isaac Stern'],
    ['cello-concerto', 'Caractacus'],
    ['cello-concerto', 'Violin Concerto'],
    ['cello-concerto', 'Enigma Variations'],
    ['cello-concerto', 'Sea Pictures'],
  ];

  it.each(wrong)('%s rejects "%s"', (id, answer) => {
    expect(isAnswerCorrect(elgarQuestion(id), answer)).toBe(false);
  });

  it("reproduces Pam Douglas's 7/12 on-air round", () => {
    const onAirAnswers = [
      'Broadheath', // correct
      'Pollitzer', // correct
      "Salut d'Amour", // correct
      'Nimrod', // correct
      'Coates', // wrong — Hans Richter
      'Spanish Lady', // wrong — The Sanguine Fan
      'Benson', // correct
      'The Ark', // correct
      'For The Fallen', // wrong — Arthur
      '', // passed — Satanford
      'Menuhin', // correct
      'Caractacus', // wrong — Cello Concerto
    ];

    expect(onAirAnswers).toHaveLength(ELGAR_QUIZ.questions.length);
    const correct = ELGAR_QUIZ.questions.filter((q, index) =>
      isAnswerCorrect(q, onAirAnswers[index] ?? ''),
    );
    expect(correct).toHaveLength(ELGAR_QUIZ.expertScore);
    expect(correct).toHaveLength(7);
  });
});
