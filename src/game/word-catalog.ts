import { loadPublicItems, readLocalItems, type TermItem, type Translation } from '@/games/content';
import { supabase } from '@/lib/supabase';

import { isLanguage, languages, type Language } from './i18n';
import { localizedWord } from './locales/words';
import { sets, type WordLists } from './words';

type TermRow = {
  id: number;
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

async function remoteTerms(categories: string[], signal: AbortSignal) {
  const client = supabase;
  if (!client || !categories.length) return [];

  return loadPublicItems(signal, async request => {
    const queryTerms = (includeHint: boolean) => client.schema('public').from('terms')
      .select(`id, category_code, difficulty, term_translations(language_code, word${includeHint ? ', hint' : ''}), categories!inner(active)`)
      .eq('active', true)
      .eq('categories.active', true)
      .in('category_code', categories)
      .order('sort_order')
      .order('id')
      .abortSignal(request)
      .returns<TermRow[]>();

    // Keep the remote words available when the catalog has not received the hint migration.
    const result = await queryTerms(true);
    const { data, error } = result.error?.code === '42703' ? await queryTerms(false) : result;
    return error ? [] : data ?? [];
  });
}

function defaultTerms(set: (typeof sets)[number], remote: TermRow[]): TermItem[] {
  const items = remote.filter(row => row.category_code === set.id).flatMap(row => {
    const translations = row.term_translations.flatMap(({ language_code, word, hint }): Translation[] =>
      isLanguage(language_code) && word.trim() ? [{ language_code, word: word.trim(), hint: hint?.trim() || null }] : []);
    return translations.some(translation => translation.language_code === 'de') ? [{
      game: 'shia-imposter' as const, id: `remote-${row.id}`, active: true, difficulty: row.difficulty, translations,
    }] : [];
  });
  const supported = Object.keys(languages).filter(isLanguage);
  return set.rows.flatMap((words, difficulty) => {
    const matches = items.filter(item => item.difficulty === difficulty);
    return matches.length ? matches : words.map(word => ({
      game: 'shia-imposter', id: `bundled-${difficulty}-${word}`, active: true, difficulty,
      translations: supported.map(language_code => ({ language_code, word: localizedWord(word, set.label, language_code), hint: null })),
    }));
  });
}

export async function loadImposterItems(category: string, signal: AbortSignal): Promise<TermItem[]> {
  const set = sets.find(item => item.id === category);
  if (!set) return [];
  return await readLocalItems('shia-imposter', category) ?? defaultTerms(set, await remoteTerms([category], signal));
}

export async function loadWordCatalog(signal: AbortSignal, onLocal?: (catalog: WordCatalog) => void): Promise<WordCatalog> {
  const local = await Promise.all(sets.map(set => readLocalItems('shia-imposter', set.id).catch(() => null)));
  if (signal.aborted) return buildWordCatalog(local, []);
  onLocal?.(buildWordCatalog(local, []));
  const remote = await remoteTerms(sets.filter((_, index) => local[index] === null).map(set => set.id), signal);
  return buildWordCatalog(local, remote);
}

function buildWordCatalog(local: (TermItem[] | null)[], remote: TermRow[]): WordCatalog {
  const translations = new Map<string, Translations>();
  const lists = sets.map((set, index) => {
    const levels: string[][] = [[], [], []];
    for (const item of local[index] ?? defaultTerms(set, remote)) {
      const word = item.translations.find(row => row.language_code === 'de')?.word;
      const list = levels[item.difficulty];
      if (!item.active || !word || !list) continue;
      list.push(word);
      translations.set(translationKey(set.label, word), Object.fromEntries(item.translations.map(
        ({ language_code, word, hint }) => [language_code, { word, hint: hint ?? undefined }],
      )));
    }
    return levels;
  });
  return { lists, translations };
}
