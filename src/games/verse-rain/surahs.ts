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

export type Verse = readonly [arabic: string, transliteration: string];

export type Surah = {
  number: number;
  title: TranslationKey;
  arabicName: string;
  audio: number;
  recording: `https://${string}`;
  boundaries: readonly number[];
  verses: readonly Verse[];
};

// The first boundary follows the opening Basmala. The final one follows the last verse.
// Transliterations use the pronunciation when stopping at the end of each verse.
export const surahs: readonly Surah[] = [
  {
    number: 110,
    title: 'verseRainNasr',
    arabicName: 'النَّصْر',
    audio: require('@/assets/game/verse-rain/110.mp3'),
    recording: 'https://commons.wikimedia.org/wiki/File:Chapter_110,_An-Nasr_(Murattal)_v2_-_Recitation_of_the_Holy_Qur%27an.mp3',
    boundaries: [6.8, 14.95, 24.97, 36.0],
    verses: [
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ',
        'Idhā jāʾa naṣru llāhi wa-l-fatḥ'],
      ['وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا',
        'Wa-raʾayta n-nāsa yadkhulūna fī dīni llāhi afwājā'],
      ['فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ إِنَّهُ كَانَ تَوَّابًا',
        'Fa-sabbiḥ bi-ḥamdi rabbika wastaghfirhu innahū kāna tawwābā'],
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
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ تَبَّتْ يَدَا أَبِي لَهَبٍ وَتَبَّ',
        'Tabbat yadā abī lahabin wa-tabb'],
      ['مَا أَغْنَىٰ عَنْهُ مَالُهُ وَمَا كَسَبَ', 'Mā aghnā ʿanhu māluhū wa-mā kasab'],
      ['سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ', 'Sa-yaṣlā nāran dhāta lahab'],
      ['وَامْرَأَتُهُ حَمَّالَةَ الْحَطَبِ', 'Wamraʾatuhū ḥammālata l-ḥaṭab'],
      ['فِي جِيدِهَا حَبْلٌ مِّن مَّسَدٍ', 'Fī jīdihā ḥablun min masad'],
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
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ هُوَ اللَّهُ أَحَدٌ', 'Qul huwa llāhu aḥad'],
      ['اللَّهُ الصَّمَدُ', 'Allāhu ṣ-ṣamad'],
      ['لَمْ يَلِدْ وَلَمْ يُولَدْ', 'Lam yalid wa-lam yūlad'],
      ['وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', 'Wa-lam yakun lahū kufuwan aḥad'],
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
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', 'Qul aʿūdhu bi-rabbi l-falaq'],
      ['مِن شَرِّ مَا خَلَقَ', 'Min sharri mā khalaq'],
      ['وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', 'Wa-min sharri ghāsiqin idhā waqab'],
      ['وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', 'Wa-min sharri n-naffāthāti fī l-ʿuqad'],
      ['وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', 'Wa-min sharri ḥāsidin idhā ḥasad'],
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
      ['بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ قُلْ أَعُوذُ بِرَبِّ النَّاسِ', 'Qul aʿūdhu bi-rabbi n-nās'],
      ['مَلِكِ النَّاسِ', 'Maliki n-nās'],
      ['إِلَٰهِ النَّاسِ', 'Ilāhi n-nās'],
      ['مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', 'Min sharri l-waswāsi l-khannās'],
      ['الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', 'Alladhī yuwaswisu fī ṣudūri n-nās'],
      ['مِنَ الْجِنَّةِ وَالنَّاسِ', 'Mina l-jinnati wa-n-nās'],
    ],
  },
];

export const basmala: Verse = [
  surahs[0].verses[0][0].split(' ').slice(0, 4).join(' '),
  'Bismi llāhi r-raḥmāni r-raḥīm',
];

export function getVerse(surah: Surah, index: number): Verse {
  const verse = surah.verses[index];
  // Tanzil includes the opening Basmala before verse 1 in the plain-text export.
  return index === 0 ? [verse[0].slice(basmala[0].length + 1), verse[1]] : verse;
}
