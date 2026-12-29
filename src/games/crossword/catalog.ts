import { useEffect, useState } from 'react';

import type { Language } from '@/game/i18n';
import { supabase } from '@/lib/supabase';

import { catalogTimeoutMs, type GameStatus } from '../status';
import { bundledPuzzles } from './puzzles';
import { buildPuzzle, type CrosswordPuzzle } from './round';

export function useCrosswordPuzzles(status: GameStatus, language: Language) {
  const [catalog, setCatalog] = useState<{ language: Language; puzzles: CrosswordPuzzle[] } | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client || status !== 'published') return;

    const request = new AbortController();
    const timer = setTimeout(() => {
      request.abort();
      setCatalog({ language, puzzles: [] });
    }, catalogTimeoutMs);

    const load = async () => {
      try {
        const { data, error } = await client.schema('public').from('crossword_puzzles')
          .select('id, title, difficulty, crossword_entries(row_number, column_number, direction, clue, solution)')
          .eq('language_code', language).eq('active', true)
          .order('difficulty').order('id').abortSignal(request.signal);
        if (request.signal.aborted) return;

        const puzzles: CrosswordPuzzle[] = [];
        for (const row of error ? [] : data ?? []) {
          const entries = row.crossword_entries.map(entry => ({
            row: entry.row_number, column: entry.column_number, direction: entry.direction,
            clue: entry.clue, solution: entry.solution,
          }));
          const puzzle = buildPuzzle(language, `remote-${row.id}`, row.title, row.difficulty, entries);
          if (puzzle) puzzles.push(puzzle);
        }
        setCatalog({ language, puzzles });
      } catch {
        if (!request.signal.aborted) setCatalog({ language, puzzles: [] });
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

  if (status !== 'published' || !supabase) return bundledPuzzles[language];
  if (catalog?.language !== language) return null;
  return catalog.puzzles.length ? catalog.puzzles : bundledPuzzles[language];
}
