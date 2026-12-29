import type { Quiz } from '../types';

/**
 * The eleven specialist-subject questions put to James Clayton when his
 * subject was The Tintin Books of Hergé on Mastermind (BBC Two, 17 Aug 2026).
 * He scored 7, answering Casterman, Nelson's Column, Sons of the Dragon and
 * Diplodocus wrongly (Methuen, Eiffel Tower, Brothers of the Dragon and
 * Brontosaurus), and passing on none.
 */
export const TINTIN_QUIZ: Quiz = {
  id: 'tintin',
  subject: 'The Tintin Books of Hergé',
  intro:
    'Eleven questions on the Tintin books of Hergé, as put to James Clayton on Mastermind. Type your answers — close enough counts.',
  source: 'Mastermind · BBC Two · 17 August 2026',
  expertName: 'James Clayton',
  expertScore: 7,
  questions: [
    {
      id: 'cosmos-pictures',
      prompt:
        "In Cigars of the Pharaoh, what's the surname of the tycoon owner of Cosmos Pictures, whom Tintin meets aboard the MS Isis?",
      answer: 'Rastapopoulos',
      accepted: ['Rastapopoulos', 'Roberto Rastapopoulos'],
    },
    {
      id: 'black-island-assistant',
      prompt:
        "What was the name of Hergé's long-standing assistant whom he sent on a tour of Britain in the 1960s to research and update details for the English language version of The Black Island?",
      answer: 'Bob de Moor',
      accepted: ['Bob de Moor', 'De Moor', 'DeMoor', 'Robert de Moor'],
    },
    {
      id: 'publisher-1952',
      prompt:
        "In 1952, The Secret of the Unicorn and Red Rackham's Treasure were translated into English by which publisher?",
      answer: 'Casterman',
      accepted: ['Casterman', 'Éditions Casterman', 'Editions Casterman'],
    },
    {
      id: 'peruvian-orange-seller',
      prompt:
        "What's the name of the young Peruvian orange seller in Prisoners of the Sun who helps to guide Tintin through the Andes to the temple of the sun?",
      answer: 'Zorrino',
      accepted: ['Zorrino', 'Zorino'],
    },
    {
      id: 'destination-moon-landmark',
      prompt:
        "In Destination Moon, Captain Haddock likens the idea of Professor Calculus's rocket being able to fly to the moon to playing a penny whistle in front of what landmark and expecting it to dance the samba?",
      answer: "Nelson's Column",
      accepted: ["Nelson's Column", 'Nelsons Column', 'Nelson Column'],
    },
    {
      id: 'blue-lotus-society',
      prompt:
        "What's the name of the secret society headed by Wang Chen-Yee and dedicated to the fight against the opium trade that Tintin encounters in Shanghai in The Blue Lotus?",
      answer: 'Sons of the Dragon',
      accepted: [
        'Sons of the Dragon',
        'The Sons of the Dragon',
        'Sons of Dragon',
        'Sons of the Dragon Society',
      ],
    },
    {
      id: 'klow-dinosaur',
      prompt:
        "In King Ottokar's Sceptre, Tintin and his dog Snowy shelter from the rain in the Klow Natural History Museum, only for Snowy to cause trouble by stealing a bone from the skeleton of what large dinosaur?",
      answer: 'Diplodocus',
      accepted: ['Diplodocus', 'A diplodocus', 'Diplodocus skeleton'],
    },
    {
      id: 'land-of-black-gold-radio',
      prompt:
        "Shortly before their car's engine blows up in Land of Black Gold, the detectives Thomson and Thompson are listening to what radio station?",
      answer: 'Radio Luxembourg',
      accepted: [
        'Radio Luxembourg',
        'Radio Luxemburg',
        'Luxembourg',
        'Luxembourg Radio',
        'Radio Luxembourg 208',
      ],
    },
    {
      id: 'sir-francis-king',
      prompt:
        'In The Secret of the Unicorn, when Captain Haddock is showing Tintin a portrait of his ancestor, Sir Francis Haddock, he tells him that Sir Francis lived during the reign of which King?',
      answer: 'Charles II',
      accepted: ['Charles II', 'Charles the Second', 'King Charles II', 'Charles 2'],
    },
    {
      id: 'black-island-goat',
      prompt:
        "When Tintin is about to be forced at gunpoint to jump off the Sussex cliffs in The Black Island, Snowy saves him by biting what animal, causing it to knock over Tintin's assailants?",
      answer: 'Goat',
      accepted: ['Goat', 'A goat', 'Billy goat', 'Mountain goat', 'Nanny goat'],
    },
    {
      id: 'explorers-on-the-moon',
      prompt:
        "In Explorers on the Moon, Professor Calculus says that on arrival they'll be landing beside what lunar location, prompting Thompson to comment that he didn't know there was a seaside resort there?",
      answer: 'Sea of Nectar',
      accepted: ['Sea of Nectar', 'The Sea of Nectar', 'Mare Nectaris', 'Nectar Sea'],
    },
  ],
};
