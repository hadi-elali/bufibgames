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
export const erklaersLogo: ImageProps['source'] = require('@/assets/images/erklaers-logo.png');
export const hangmanLogo: ImageProps['source'] = require('@/assets/images/hangman-logo.png');
export const verseRainLogo: ImageProps['source'] = require('@/assets/images/verse-rain-logo.png');
export const shiaQuizLogo: ImageProps['source'] = require('@/assets/shia-quiz/design/Q14/Shia-Quiz-Q14.png');
export const memoryLogo: ImageProps['source'] = require('@/assets/images/memory-logo.png');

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
  {
    id: 'quizduell',
    route: '/games/quizduell',
    title: 'quizDuel',
    description: 'quizDuelDescription',
    groupSize: 'quizDuelGroupSize',
    artwork: shiaQuizLogo,
  },
  {
    id: 'crossword',
    route: '/games/crossword',
    title: 'crossword',
    description: 'crosswordDescription',
    artwork: crosswordLogo,
  },
  {
    id: 'verse-rain',
    route: '/games/verse-rain',
    title: 'verseRain',
    description: 'verseRainDescription',
    artwork: verseRainLogo,
  },
  {
    id: 'memory',
    route: '/games/memory',
    title: 'memory',
    description: 'memoryDescription',
    artwork: memoryLogo,
  },
  {
    id: 'erklaers',
    route: '/games/erklaers',
    title: 'erklaers',
    description: 'erklaersDescription',
    groupSize: 'erklaersGroupSize',
    artwork: erklaersLogo,
  },
];
