import type { ImageProps } from 'expo-image';
import type { Href } from 'expo-router';

import type { TranslationKey } from '@/game/i18n';

type GameEntry = {
  id: string;
  title: TranslationKey;
} & ({
  route: Href;
  description: TranslationKey;
  groupSize?: TranslationKey;
} | { route?: never }) & ({ artwork: ImageProps['source'] } | { symbol: string });

export const crosswordLogo: ImageProps['source'] = require('@/assets/images/crossword-logo.png');
export const hangmanLogo: ImageProps['source'] = require('@/assets/images/hangman-logo.png');

export const games: readonly GameEntry[] = [
  {
    id: 'shia-imposter',
    route: '/games/shia-imposter',
    title: 'brand',
    description: 'imposterDescription',
    groupSize: 'imposterGroupSize',
    artwork: require('@/assets/images/shia-imposter-title-image.png'),
  },
  {
    id: 'hangman',
    route: '/games/hangman',
    title: 'hangman',
    description: 'hangmanDescription',
    artwork: hangmanLogo,
  },
  { id: 'quizduell', title: 'quizDuel', symbol: '?' },
  {
    id: 'crossword',
    route: '/games/crossword',
    title: 'crossword',
    description: 'crosswordDescription',
    artwork: crosswordLogo,
  },
];
