import { supabase } from '@/lib/supabase';

import { isLanguage, type Language } from './i18n';
import { localizedWord } from './locales/words';
import { sets, type WordLists } from './words';

type TermRow = {
  category_code: string;
  difficulty: number;
  term_translations: { language_code: string; word: string; hint?: string | null }[];
};

type Translations = Partial<Record<Language, { word: string; hint?: string }>>;

export type WordCatalog = {
  lists: WordLists;
  translations: ReadonlyMap<string, Translations>;
};

const translationKey = (category: string, word: string) => category + ':' + word;

export function catalogTerm(catalog: WordCatalog | null, word: string, category: string, language: Language) {
  const translation = catalog?.translations.get(translationKey(category, word))?.[language];
  return {
    displayWord: translation?.word ?? localizedWord(word, category, language),
    displayHint: translation?.hint,
  };
}

export async function loadWordCatalog(signal: AbortSignal): Promise<WordCatalog | null> {
  const client = supabase;
  if (!client) return null;

  const queryTerms = (includeHint: boolean) => client.schema('public').from('terms')
    .select(`category_code, difficulty, term_translations(language_code, word${includeHint ? ', hint' : ''}), categories!inner(active)`)
    .eq('active', true)
    .eq('categories.active', true)
    .in('category_code', sets.map(({ id }) => id))
    .order('sort_order')
    .order('id')
    .abortSignal(signal)
    .returns<TermRow[]>();

  // Keep the remote words available when the catalog has not received the hint migration.
  const result = await queryTerms(true);
  const { data, error } = result.error?.code === '42703' ? await queryTerms(false) : result;
  if (error || !data?.length) return null;

  const categories = new Map<string, { label: string; lists: string[][] }>(
    sets.map(({ id, label, rows }) => [id, { label, lists: rows.map(() => []) }]),
  );
  const translations = new Map<string, Translations>();

  for (const term of data) {
    const category = categories.get(term.category_code);
    const list = category?.lists[term.difficulty];
    if (!category || !list) continue;

    const localized: Translations = {};
    for (const { language_code, word, hint } of term.term_translations) {
      const text = word.trim();
      if (isLanguage(language_code) && text) localized[language_code] = { word: text, hint: hint?.trim() || undefined };
    }
    const germanWord = localized.de?.word;
    if (!germanWord) continue;

    list.push(germanWord);
    translations.set(translationKey(category.label, germanWord), localized);
  }

  const lists = sets.map(({ id, rows }) => rows.map((bundled, difficulty) => {
    const remote = categories.get(id)?.lists[difficulty];
    return remote?.length ? remote : bundled;
  }));
  return { lists, translations };
}
