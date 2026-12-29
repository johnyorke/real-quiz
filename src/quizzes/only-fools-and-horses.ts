import type { Quiz } from '../types';

/**
 * The twelve specialist-subject questions put to Katie Williams when her
 * subject was Only Fools and Horses on Mastermind (BBC Two, 26 Oct 2022).
 * She scored 9, passing on the Ridgemere question and on the actress who
 * played Pamela, and answering Wimbledon instead of the Miami Open.
 */
export const ONLY_FOOLS_AND_HORSES_QUIZ: Quiz = {
  id: 'only-fools-and-horses',
  subject: 'Only Fools and Horses',
  intro:
    'Twelve questions on Only Fools and Horses, as put to Katie Williams on Mastermind. Type your answers — close enough counts.',
  source: 'Mastermind · BBC Two · 26 October 2022',
  expertName: 'Katie Williams',
  expertScore: 9,
  questions: [
    {
      id: 'grandad-actor',
      prompt:
        "Uncle Albert moves in with the Trotter family at their flat in Nelson Mandela House, after the death of Grandad, who'd been played by which veteran actor?",
      answer: 'Lennard Pearce',
      accepted: ['Lennard Pearce', 'Lennard Pierce', 'Pierce'],
    },
    {
      id: 'margate-special',
      prompt:
        "What's the title of the Christmas special in which the Trotters and their friends visit Margate on a coach that explodes because it's been equipped with one of Del's faulty car radios?",
      answer: "The Jolly Boys' Outing",
      accepted: [
        "The Jolly Boys' Outing",
        'Jolly Boys Outing',
        "Jolly Boys' Outing",
        'The Jolly Boys Outing',
        'Jolly Boys',
      ],
    },
    {
      id: 'touch-of-glass-lords',
      prompt:
        "In A Touch of Glass, what's the last name of the Lord and Lady to whom Del tries to sell a china cat ornament that plays the tune How Much Is That Doggie in the Window?",
      answer: 'Ridgemere',
      accepted: ['Ridgemere', 'Ridgemere Hall', 'Lord Ridgemere', 'Lady Ridgemere'],
    },
    {
      id: 'video-nasty-creature',
      prompt:
        'When Rodney receives a film grant in the episode Video Nasty, Del has an idea for a disaster movie involving what creature escaping from a zoo and roaming loose in the city?',
      answer: 'Rhinoceros',
      accepted: ['Rhinoceros', 'Rhino'],
    },
    {
      id: 'boycie-middle-name',
      prompt:
        "During Elsie Partridge's séance in Sickness and Wealth, the snooty second-hand car dealer Boycie says that he has what middle name?",
      answer: 'Aubrey',
      accepted: ['Aubrey'],
    },
    {
      id: 'pamela-actress',
      prompt:
        "Which actress plays Cassandra's haughty mother, Pamela, who is dismayed by the combination of champagne, whelks and jellied eels at Cassandra and Rodney's wedding reception at the Nag's Head pub?",
      answer: 'Wanda Ventham',
      accepted: ['Wanda Ventham', 'Wanda', 'Ventham'],
    },
    {
      id: 'marble-arch',
      prompt:
        "Del successfully enters a painting of Rodney's into an art competition for under-15s. According to the painting's title, what famous London landmark is depicted at dawn?",
      answer: 'Marble Arch',
      accepted: ['Marble Arch', 'Marble Arch at Dawn'],
    },
    {
      id: 'shakespeare-play',
      prompt:
        'In The Chance of a Lunchtime, while trying to sell doorbells that play various national anthems, Del helps his partner Raquel to learn her lines for an audition to star in a production of which Shakespeare play?',
      answer: 'As You Like It',
      accepted: ['As You Like It'],
    },
    {
      id: 'trigger-medal',
      prompt:
        "What's the name of the councillor who presents the road sweeper Trigger with a medal for using the same broom for 20 years, not realising that during that time it's had 17 new heads and 14 new handles?",
      answer: 'Councillor Murray',
      accepted: ['Councillor Murray', 'Councilor Murray', 'Murray'],
    },
    {
      id: 'goldrush',
      prompt:
        'In If They Could See Us Now, Del appears on what fictional game show, hosted by Jonathan Ross, in the hope of winning a monetary prize?',
      answer: 'Goldrush',
      accepted: ['Goldrush', 'Gold Rush'],
    },
    {
      id: 'miami-open',
      prompt:
        'While trying to impress two women in a nightclub in the episode Go West Young Man, Del tries to convince them that Rodney is an international tennis player who beat Jimmy Connors in which tournament?',
      answer: 'Miami Open',
      accepted: ['Miami Open', 'Miami'],
    },
    {
      id: 'stolen-appliance',
      prompt:
        'In May the Force Be With You, the police inspector Roy Slater, a hated former schoolmate of Del’s, arrives in Peckham, tasked with tracking down what appliance that has been stolen from Lewisham Grove?',
      answer: 'Microwave oven',
      accepted: ['Microwave oven', 'Microwave'],
    },
  ],
};
