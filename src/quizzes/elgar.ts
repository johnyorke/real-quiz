import type { Quiz } from '../types';

/**
 * The twelve specialist-subject questions put to Pam Douglas when her
 * subject was Sir Edward Elgar on Mastermind (BBC Two, 24 Jan 2022).
 * She scored 7, answering Coates, Spanish Lady, For The Fallen and
 * Caractacus wrongly (Hans Richter, The Sanguine Fan, Arthur and the Cello
 * Concerto), and passing on Satanford.
 */
export const ELGAR_QUIZ: Quiz = {
  id: 'elgar',
  subject: 'Sir Edward Elgar',
  intro:
    'Twelve questions on Sir Edward Elgar, as put to Pam Douglas on Mastermind. Type your answers — close enough counts.',
  source: 'Mastermind · BBC Two · 24 January 2022',
  expertName: 'Pam Douglas',
  expertScore: 7,
  questions: [
    {
      id: 'broadheath',
      prompt:
        'The earliest known composition by Edward Elgar is a tune whose title includes the name of which Worcestershire village where he was born?',
      answer: 'Broadheath',
      accepted: [
        'Broadheath',
        'Lower Broadheath',
        'Broad Heath',
        'The Broadheath',
      ],
    },
    {
      id: 'pollitzer',
      prompt:
        'In 1877, the young Elgar travelled to London to receive lessons from which celebrated violin teacher?',
      answer: 'Adolf Pollitzer',
      accepted: [
        'Adolf Pollitzer',
        'Adolph Pollitzer',
        'Pollitzer',
        'A Pollitzer',
      ],
    },
    {
      id: 'salut-damour',
      prompt:
        'A short piece entitled Liebesgruss, which Elgar wrote for his fiancée Alice, later became a popular success when it was published under what French title?',
      answer: "Salut d'Amour",
      accepted: [
        "Salut d'Amour",
        'Salut Damour',
        "Salut d Amour",
        'Salut',
      ],
    },
    {
      id: 'nimrod',
      prompt:
        'In the work known as the Enigma Variations, what name did Elgar give to the variation inspired by his friend August Jaeger?',
      answer: 'Nimrod',
      accepted: ['Nimrod', 'Nimrod variation', 'Variation IX', 'Variation 9'],
    },
    {
      id: 'gerontius-conductor',
      prompt:
        "Who conducted the poorly rehearsed 1900 premiere of Elgar's choral work The Dream of Gerontius, after which Elgar remarked, 'I always said God was against art'?",
      answer: 'Hans Richter',
      accepted: ['Hans Richter', 'Richter'],
    },
    {
      id: 'sanguine-fan',
      prompt:
        'What was the title of the one-act ballet based on the mythological story of Pan and Echo, which Elgar composed for a charity concert in 1917?',
      answer: 'The Sanguine Fan',
      accepted: [
        'The Sanguine Fan',
        'Sanguine Fan',
        'Sanguine',
        'Elgar Sanguine Fan',
      ],
    },
    {
      id: 'land-of-hope-and-glory',
      prompt:
        "Which Eton schoolmaster provided the lyrics that were added to the trio from Elgar's Pomp and Circumstance March No 1 to create the famous song Land of Hope and Glory?",
      answer: 'A. C. Benson',
      accepted: [
        'A. C. Benson',
        'A C Benson',
        'AC Benson',
        'Arthur Benson',
        'Arthur Christopher Benson',
        'Benson',
      ],
    },
    {
      id: 'the-ark',
      prompt:
        'What nickname did Elgar give to the laboratory he set up at his Hereford home, where he performed chemistry experiments as a hobby?',
      answer: 'The Ark',
      accepted: ['The Ark', 'Ark', 'Elgar Ark'],
    },
    {
      id: 'arthur',
      prompt:
        'Elgar was devastated by the death of his wife, Alice, and wrote few significant works thereafter, though in 1923 he was persuaded to write incidental music for what play by Laurence Binyon?',
      answer: 'Arthur',
      accepted: ['Arthur', 'Arthur: A Tragedy', 'Arthur A Tragedy'],
    },
    {
      id: 'satanford',
      prompt:
        "Elgar disliked his fellow composer Charles Villiers Stanford, and inserted what insulting variation on his name into the demon's chorus in The Dream of Gerontius?",
      answer: 'Satanford',
      accepted: ['Satanford', 'Satan Ford', 'Satanford variation'],
    },
    {
      id: 'menuhin',
      prompt:
        "Which violinist, whom Elgar described as 'the most wonderful artist I have ever heard', performed Elgar's Violin Concerto on a gramophone recording made shortly after the composer's 75th birthday in 1932?",
      answer: 'Yehudi Menuhin',
      accepted: ['Yehudi Menuhin', 'Menuhin', 'Yehudi', 'Yehudi Menuin'],
    },
    {
      id: 'cello-concerto',
      prompt:
        "On his deathbed Elgar told a friend that, 'If ever you're walking on the Malvern Hills and hear that, don't be frightened, it's only me.' He was referring to a melody from which of his works?",
      answer: 'Cello Concerto',
      accepted: [
        'Cello Concerto',
        'The Cello Concerto',
        'Elgar Cello Concerto',
        'Cello Concerto in E minor',
        'Cello',
      ],
    },
  ],
};
