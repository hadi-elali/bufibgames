import { supabase } from '@/lib/supabase';

import { isLanguage, type Language } from './i18n';
import { localizedWord } from './locales/words';
import { sets, type WordLists } from './words';

type TermRow = {
  category_code: string;
  difficulty: number;
  term_translations: { language_code: string; word: string }[];
};

type Translations = Partial<Record<Language, string>>;

export type WordCatalog = {
  lists: WordLists;
  translations: ReadonlyMap<string, Translations>;
};

const translationKey = (category: string, word: string) => category + ':' + word;

export function catalogWord(catalog: WordCatalog | null, word: string, category: string, language: Language) {
  return catalog?.translations.get(translationKey(category, word))?.[language] ?? localizedWord(word, category, language);
}

export async function loadWordCatalog(signal: AbortSignal): Promise<WordCatalog | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.schema('public').from('terms')
    .select('category_code, difficulty, term_translations(language_code, word), categories!inner(active)')
    .eq('active', true)
    .eq('categories.active', true)
    .in('category_code', sets.map(({ id }) => id))
    .order('sort_order')
    .order('id')
    .abortSignal(signal)
    .returns<TermRow[]>();
  if (error || !data?.length) return null;

  const categories = new Map<string, { label: string; lists: string[][] }>(
    sets.map(({ id, label, rows }) => [id, { label, lists: rows.map(() => []) }]),
  );
  const translations = new Map<string, Translations>();

  for (const term of data) {
    const category = categories.get(term.category_code);
    const list = category?.lists[term.difficulty];
    if (!category || !list) continue;

    const words: Translations = {};
    for (const { language_code, word } of term.term_translations) {
      const text = word.trim();
      if (isLanguage(language_code) && text) words[language_code] = text;
    }
    if (!words.de) continue;

    list.push(words.de);
    translations.set(translationKey(category.label, words.de), words);
  }

  const lists = sets.map(({ id, rows }) => rows.map((bundled, difficulty) => {
    const remote = categories.get(id)?.lists[difficulty];
    return remote?.length ? remote : bundled;
  }));
  return { lists, translations };
}
