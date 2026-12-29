import { useEffect, useState } from 'react';

import type { Language } from '@/game/i18n';
import { supabase } from '@/lib/supabase';

import { catalogTimeoutMs, type GameStatus } from '../status';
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
type WordEntry = { word: string; difficulty: number };
export function useHangmanWords(status: GameStatus, level: HangmanLevel, language: Language) {
  const [catalog, setCatalog] = useState<{ language: Language; words: WordEntry[] } | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client || status !== 'published') return;

    const request = new AbortController();
    const timer = setTimeout(() => {
      request.abort();
      setCatalog({ language, words: [] });
    }, catalogTimeoutMs);

    const load = async () => {
      try {
        const { data, error } = await client.schema('public').from('hangman_words')
          .select('word, difficulty').eq('language_code', language).eq('active', true).abortSignal(request.signal);
        if (request.signal.aborted) return;
        const playable = (error ? [] : data ?? []).flatMap(({ word, difficulty }) => {
          const normalized = normalizeWord(word, language);
          return normalized ? [{ word: normalized, difficulty }] : [];
        });
        setCatalog({ language, words: playable });
      } catch {
        if (!request.signal.aborted) setCatalog({ language, words: [] });
      } finally {
        clearTimeout(timer);
      }
    };

    void load();
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [language, status]);

  const fallback = level === 3 ? bundledWords[language].flat() : bundledWords[language][level];
  if (status !== 'published') return fallback;
  if (!catalog || catalog.language !== language) return null;

  const matches = [...new Set(catalog.words.filter(entry => level === 3 || entry.difficulty === level).map(entry => entry.word))];
  return matches.length ? matches : fallback;
}
