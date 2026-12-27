import { supabase } from '@/lib/supabase';

import { sets, type WordLists } from './words';

type WordListRow = {
  theme: string;
  difficulty: number;
  words: string[];
};

function validWords(words: unknown): words is string[] {
  return Array.isArray(words) && words.length > 0 && words.every(word => typeof word === 'string' && word.trim().length > 0);
}

export async function loadWordLists(signal: AbortSignal): Promise<WordLists | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.from('shia_imposter_word_lists')
    .select('theme, difficulty, words')
    .in('theme', sets.map(({ id }) => id))
    .abortSignal(signal)
    .returns<WordListRow[]>();
  if (error || !data?.length) return null;

  const lists = new Map(data.map(({ theme, difficulty, words }) => [`${theme}:${difficulty}`, words]));
  return sets.map(({ id, rows }) => rows.map((bundled, difficulty) => {
    const remote = lists.get(`${id}:${difficulty}`);
    return validWords(remote) ? remote : bundled;
  }));
}
