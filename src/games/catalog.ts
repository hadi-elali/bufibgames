import type { ImageProps } from 'expo-image';
import type { Href } from 'expo-router';

import type { TranslationKey } from '@/game/i18n';

type GameEntry = {
  id: string;
  title: TranslationKey;
} & ({
  route: Href;
  description: TranslationKey;
  groupSize: TranslationKey;
} | { route?: never }) & ({ artwork: ImageProps['source'] } | { symbol: string });

export const games: readonly GameEntry[] = [
  {
    id: 'shia-imposter',
    route: '/games/shia-imposter',
    title: 'brand',
    description: 'imposterDescription',
    groupSize: 'imposterGroupSize',
    artwork: require('@/assets/game/logo.webp'),
  },
  {
    id: 'hangman',
    route: '/games/hangman',
    title: 'hangman',
    description: 'hangmanDescription',
    groupSize: 'hangmanGroupSize',
    symbol: 'A _ _',
  },
  { id: 'quizduell', title: 'quizDuel', symbol: '?' },
  { id: 'crossword', title: 'crossword', symbol: '▦' },
];
