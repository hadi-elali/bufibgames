/*
  Tanzil Quran Text (Simple, Version 1.1)
  Copyright (C) 2007-2026 Tanzil Project
  License: Creative Commons Attribution 3.0

  This copy of the Quran text is carefully produced, highly
  verified and continuously monitored by a group of specialists
  at Tanzil Project.

  TERMS OF USE:

  - Permission is granted to copy and distribute verbatim copies
    of this text, but CHANGING IT IS NOT ALLOWED.

  - This Quran text can be used in any website or application,
    provided that its source (Tanzil Project) is clearly indicated,
    and a link is made to tanzil.net to enable users to keep
    track of changes.

  - This copyright notice shall be included in all verbatim copies
    of the text, and shall be reproduced appropriately in all files
    derived from or containing substantial portion of this text.

  Please check updates at: http://tanzil.net/updates/
 */

import type { TranslationKey } from '@/game/i18n';

export type Surah = {
  number: number;
  title: TranslationKey;
  arabicName: string;
  audio: number;
  recording: `https://${string}`;
  boundaries: readonly number[];
  verses: readonly string[];
};

// The first boundary follows the opening Basmala. The final one follows the last verse.
export const surahs: readonly Surah[] = [
  {
    number: 110,
    title: 'verseRainNasr',
    arabicName: 'النَّصْر',
    audio: require('@/assets/game/verse-rain/110.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_110,_An-Nasr_(Murattal)_v2_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [6.8, 14.95, 24.97, 36.0],
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
      'وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
      'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ إِنَّهُ كَانَ تَوَّابًا',
    ],
  },
  {
    number: 111,
    title: 'verseRainMasad',
    arabicName: 'الْمَسَد',
    audio: require('@/assets/game/verse-rain/111.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_111,_Al-Masad_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [6.7, 14.38, 23.27, 29.4, 35.99, 43],
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ',
      'مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ',
      'سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ',
      'وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ',
      'فِي جِيدِهَا حَبْلٌ مِّن مَّسَدٍ',
    ],
  },
  {
    number: 112,
    title: 'verseRainIkhlas',
    arabicName: 'الْإِخْلَاص',
    audio: require('@/assets/game/verse-rain/112.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_112,_Al-Ikhlas_(Murattal)_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [7.6, 11.57, 15.37, 19.65, 25.43],
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ هُوَ اللَّهُ أَحَدٌ',
      'اللَّهُ الصَّمَدُ',
      'لَمْ يَلِدْ وَلَمْ يُولَدْ',
      'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    ],
  },
  {
    number: 113,
    title: 'verseRainFalaq',
    arabicName: 'الْفَلَق',
    audio: require('@/assets/game/verse-rain/113.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_113,_Al-Falaq_(Murattal)_v2_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [7.25, 11.53, 15.45, 21.53, 28.5, 35],
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ',
      'مِن شَرِّ مَا خَلَقَ',
      'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ',
      'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ',
      'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    ],
  },
  {
    number: 114,
    title: 'verseRainNas',
    arabicName: 'النَّاس',
    audio: require('@/assets/game/verse-rain/114.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_114,_Al-Nas_(Murattal)_v2_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [7.55, 14.36, 19.64, 25.02, 33.88, 42.02, 49.9],
    verses: [
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ النَّاسِ',
      'مَلِكِ النَّاسِ',
      'إِلَٰهِ النَّاسِ',
      'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ',
      'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ',
      'مِنَ الْجِنَّةِ وَالنَّاسِ',
    ],
  },
];

export const basmala = surahs[0].verses[0].split(' ').slice(0, 4).join(' ');

export function verseText(surah: Surah, index: number) {
  // Tanzil includes the opening Basmala before verse 1 in the plain-text export.
  return index === 0 ? surah.verses[0].slice(basmala.length + 1) : surah.verses[index];
}
