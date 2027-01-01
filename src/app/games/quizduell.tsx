import type { Metadata } from 'expo-router/server';

import { ShiaQuizScreen } from '@/games/shia-quiz/screen';

export function generateMetadata(): Metadata {
  return {
    title: 'SHIA QUIZ by BufiB',
    description: 'Spielt ein Wissensduell zum schiitischen Islam und löst die goldene Lernfrage.',
  };
}

export default ShiaQuizScreen;
