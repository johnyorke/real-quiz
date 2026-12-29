import type { Quiz } from '../types';

/**
 * The ten specialist-subject questions put to Jimi Famurewa when his
 * subject was The Office on Celebrity Mastermind (BBC Two, 21 Dec 2026).
 * He scored 8, passing on Lieutenant and Demarcation.
 */
export const THE_OFFICE_QUIZ: Quiz = {
  id: 'the-office',
  subject: 'The Office',
  intro:
    'Ten questions on The Office (UK), as put to Jimi Famurewa in the 2026 Celebrity Mastermind Christmas special. Type your answers — close enough counts.',
  source: 'Celebrity Mastermind · BBC Two · 21 December 2026',
  expertName: 'Jimi Famurewa',
  expertScore: 8,
  questions: [
    {
      id: 'radio-station',
      prompt:
        'The creators of The Office, Stephen Merchant and Ricky Gervais, first met in 1997 while working together at which radio station?',
      answer: 'XFM',
      accepted: [
        'XFM',
        'X FM',
        'Radio X',
        'XFM Radio',
        'The XFM radio station',
      ],
    },
    {
      id: 'quiz-night-team',
      prompt:
        'When office manager David Brent joins up with sales rep Chris Finch at the seventh annual Wernham Hogg Quiz Night, they choose what team name?',
      answer: 'The Dead Parrots',
      accepted: [
        'The Dead Parrots',
        'Dead Parrots',
        'Dead Parrot',
        'The Dead Parrot',
      ],
    },
    {
      id: 'gareth-rank',
      prompt:
        "In the final episode of Series 1, Brent's assistant Gareth, played by Mackenzie Crook, tells Brent that he's reached what rank in the Territorial Army?",
      answer: 'Lieutenant',
      accepted: [
        'Lieutenant',
        'Leftenant',
        'Second Lieutenant',
        '2nd Lieutenant',
        'Lt',
      ],
    },
    {
      id: 'keith-food',
      prompt:
        'What foodstuff did Ewen MacIntosh, who played Keith the accountant, say he had to keep rotating between takes to avoid revealing previous bite marks, as he was getting through so many of them on camera?',
      answer: 'Scotch egg',
      accepted: ['Scotch egg', 'Scotch eggs', 'A Scotch egg'],
    },
    {
      id: 'tim-degree',
      prompt:
        "During sales rep Tim's appraisal with Brent, he says that he wants eventually to return to university to do a degree in what subject?",
      answer: 'Psychology',
      accepted: ['Psychology', 'Psych', 'Psychology degree'],
    },
    {
      id: 'dawn-lee-state',
      prompt:
        "When the former receptionist Dawn and her fiancé Lee first appear in the Christmas special, they're living with Lee's sister in which US state?",
      answer: 'Florida',
      accepted: ['Florida', 'Florida, USA'],
    },
    {
      id: 'demarcation',
      prompt:
        'In the opening episode, during an argument with Tim over his work spilling onto his desk space, what term does Gareth describe as being one word, two syllables?',
      answer: 'Demarcation',
      accepted: ['Demarcation', 'Demarkation'],
    },
    {
      id: 'brent-third',
      prompt:
        "When speaking to the new temp, Ricky Howard, Brent says that he's created an atmosphere where he's a friend first, and a boss second, and probably what third?",
      answer: 'Entertainer',
      accepted: ['Entertainer', 'An entertainer', 'Entertainer third'],
    },
    {
      id: 'brent-band',
      prompt:
        'At an in-house training session, Brent tells the staff that he used to be a singer-songwriter in a rock band with what name?',
      answer: 'Foregone Conclusion',
      accepted: [
        'Foregone Conclusion',
        'A Foregone Conclusion',
        'Forgone Conclusion',
      ],
    },
    {
      id: 'cricketer',
      prompt:
        'Which former England cricketer does Brent call a maverick and say has influenced him to not be orthodox or live by the rules?',
      answer: 'Ian Botham',
      accepted: ['Ian Botham', 'Sir Ian Botham', 'Botham', 'Beefy', 'Sir Beefy'],
    },
  ],
};
