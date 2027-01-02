import type { ImageSource } from 'expo-image';

import type { Avatar } from './types';

export const night = require('@/assets/shia-quiz/design/web/night.webp');
export const quizEmblem: ImageSource = require('@/assets/shia-quiz/design/Q14/Shia-Quiz-Q14.png');

export const avatarArt: Record<Avatar, ImageSource> = {
  lion: require('@/assets/shia-quiz/design/web/lion.jpg'),
  fox: require('@/assets/shia-quiz/design/web/fox.jpg'),
  falcon: require('@/assets/shia-quiz/design/web/falcon.jpg'),
  cat: require('@/assets/shia-quiz/design/web/cat.jpg'),
  owl: require('@/assets/shia-quiz/design/web/owl.jpg'),
  panther: require('@/assets/shia-quiz/design/web/panther.jpg'),
};

export const topicArt: Readonly<Record<string, ImageSource | undefined>> = {
  quran: require('@/assets/shia-quiz/design/web/quran.jpg'),
  prophets: require('@/assets/shia-quiz/design/web/prophets.jpg'),
  ahlulbayt: require('@/assets/shia-quiz/design/web/ahlulbayt.jpg'),
  karbala: require('@/assets/shia-quiz/design/web/karbala.jpg'),
  akhlaq: require('@/assets/shia-quiz/design/web/akhlaq.jpg'),
  dua: require('@/assets/shia-quiz/design/web/dua.jpg'),
  places: require('@/assets/shia-quiz/design/web/places.jpg'),
  practice: require('@/assets/shia-quiz/design/web/practice.jpg'),
};
