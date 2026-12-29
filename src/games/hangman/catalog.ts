import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Language } from '@/game/i18n';
import { supabase } from '@/lib/supabase';

import { loadPublicItems, readLocalItems, type HangmanItem } from '../content';
import type { GameStatus } from '../status';
import { normalizeWord, type HangmanLevel } from './round';

const bundledWords = {
  de: [
    ['Imam Ali', 'Karbala', 'Kufa', 'Nadschaf', 'Qom', 'Sayyida Zainab'],
    ['Ahlulbayt', 'Arbaeen', 'Ashura', 'Eid al-Ghadir', 'Gebetsstein', 'Muharram'],
    ['Die zwölf Imame', 'Dua Kumail', 'Hadith al-Kisa', 'Nahj al-Balagha', 'Ziyarat Ashura'],
  ],
  en: [
    ['Imam Ali', 'Karbala', 'Kufa', 'Najaf', 'Qom', 'Lady Zainab'],
    ['Ahlulbayt', 'Arbaeen', 'Ashura', 'Eid al-Ghadir', 'Prayer tablet', 'Muharram'],
    ['The Twelve Imams', 'Dua Kumayl', 'Hadith al-Kisa', 'Nahj al-Balagha', 'Ziyarat Ashura'],
  ],
  ar: [
    ['الإمام علي', 'كربلاء', 'الكوفة', 'النجف', 'قم', 'السيدة زينب'],
    ['أهل البيت', 'الأربعين', 'عاشوراء', 'عيد الغدير', 'تربة الصلاة', 'محرم'],
    ['الأئمة الاثنا عشر', 'دعاء كميل', 'حديث الكساء', 'نهج البلاغة', 'زيارة عاشوراء'],
  ],
  fa: [
    ['امام علی', 'کربلا', 'کوفه', 'نجف', 'قم', 'حضرت زینب'],
    ['اهل بیت', 'اربعین', 'عاشورا', 'عید غدیر', 'مهر نماز', 'محرم'],
    ['دوازده امام', 'دعای کمیل', 'حدیث کسا', 'نهج البلاغه', 'زیارت عاشورا'],
  ],
} satisfies Record<Language, string[][]>;

async function remoteWords(language: Language, signal: AbortSignal): Promise<HangmanItem[]> {
  const client = supabase;
  if (!client) return [];
  return loadPublicItems(signal, async request => {
    const { data, error } = await client.schema('public').from('hangman_words').select('id, word, difficulty')
      .eq('language_code', language).eq('active', true).order('id').abortSignal(request);
    return (error ? [] : data ?? []).flatMap(({ id, word, difficulty }) => {
      const normalized = normalizeWord(word, language);
      return normalized ? [{ game: 'hangman', id: `remote-${id}`, active: true, difficulty, word: normalized }] : [];
    });
  });
}

export async function loadHangmanItems(language: Language, signal: AbortSignal): Promise<HangmanItem[]> {
  const stored = await readLocalItems('hangman', language);
  if (stored) return stored;
  const remote = await remoteWords(language, signal);
  return bundledWords[language].flatMap((words, difficulty) => {
    const matches = remote.filter(item => item.difficulty === difficulty);
    return matches.length ? matches : words.map(word => ({
      game: 'hangman' as const, id: `bundled-${difficulty}-${word}`, active: true, difficulty, word,
    }));
  });
}

export function useHangmanWords(status: GameStatus, level: HangmanLevel, language: Language) {
  const [catalog, setCatalog] = useState<{ language: Language; local: boolean; words: HangmanItem[] } | null>(null);

  useFocusEffect(useCallback(() => {
    const request = new AbortController();
    const load = async () => {
      const local = await readLocalItems('hangman', language).catch(() => null);
      const words = local ?? (status === 'published' ? await remoteWords(language, request.signal) : []);
      if (!request.signal.aborted) setCatalog({ language, local: local !== null, words });
    };
    void load();
    return () => request.abort();
  }, [language, status]));

  if (catalog?.language !== language) return null;
  const matches = [...new Set(catalog.words.filter(entry => entry.active && (level === 3 || entry.difficulty === level))
    .map(entry => normalizeWord(entry.word, language)).filter(word => word !== null))];
  if (catalog.local || matches.length) return matches;
  return level === 3 ? bundledWords[language].flat() : bundledWords[language][level];
}
