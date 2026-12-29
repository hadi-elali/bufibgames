import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Language } from '@/game/i18n';
import { supabase } from '@/lib/supabase';

import { loadPublicItems, readLocalItems, type PuzzleItem } from '../content';
import type { GameStatus } from '../status';
import { bundledPuzzles, layouts } from './puzzles';
import { buildPuzzle, type CrosswordPuzzle } from './round';

export function puzzleFromItem(item: PuzzleItem, language: Language): CrosswordPuzzle | null {
  const entries = item.entries.map(entry => ({
    ...entry,
    row: /^\d+$/.test(entry.row) ? Number(entry.row) : NaN,
    column: /^\d+$/.test(entry.column) ? Number(entry.column) : NaN,
    clue: entry.clue.trim(),
    solution: entry.solution.trim(),
  }));
  if (entries.some(({ row, column, solution }) =>
    !Number.isSafeInteger(row) || !Number.isSafeInteger(column) || solution.length > 64 || /\s/u.test(solution))) return null;
  return buildPuzzle(language, item.id ?? 'preview', item.title.trim(), item.difficulty, entries);
}

async function remoteItems(language: Language, signal: AbortSignal): Promise<PuzzleItem[]> {
  const client = supabase;
  if (!client) return [];
  return loadPublicItems(signal, async request => {
    const { data, error } = await client.schema('public').from('crossword_puzzles')
      .select('id, title, difficulty, crossword_entries(row_number, column_number, direction, clue, solution)')
      .eq('language_code', language).eq('active', true)
      .order('difficulty').order('id').abortSignal(request);
    return (error ? [] : data ?? []).map(row => ({
      game: 'crossword', id: `remote-${row.id}`, active: true, difficulty: row.difficulty, title: row.title,
      entries: row.crossword_entries.map(entry => ({
        row: String(entry.row_number), column: String(entry.column_number), direction: entry.direction,
        clue: entry.clue, solution: entry.solution,
      })),
    }));
  });
}

function bundledItems(language: Language): PuzzleItem[] {
  return layouts[language].map(({ title, difficulty, entries }, index) => ({
    game: 'crossword', id: `bundled-${language}-${index}`, active: true, difficulty, title,
    entries: entries.map(([row, column, direction, solution, clue]) => ({
      row: String(row), column: String(column), direction, clue, solution,
    })),
  }));
}

export async function loadCrosswordItems(language: Language, signal: AbortSignal): Promise<PuzzleItem[]> {
  const stored = await readLocalItems('crossword', language);
  if (stored) return stored;
  const remote = await remoteItems(language, signal);
  const playable = remote.filter(item => puzzleFromItem(item, language));
  return playable.length ? playable : bundledItems(language);
}

function playablePuzzles(items: PuzzleItem[], language: Language) {
  return items.filter(item => item.active).map(item => puzzleFromItem(item, language))
    .filter((puzzle): puzzle is CrosswordPuzzle => puzzle !== null);
}

export function useCrosswordPuzzles(status: GameStatus, language: Language) {
  const [catalog, setCatalog] = useState<{ language: Language; puzzles: CrosswordPuzzle[] } | null>(null);

  useFocusEffect(useCallback(() => {
    const request = new AbortController();
    const load = async () => {
      const stored = await readLocalItems('crossword', language).catch(() => null);
      const remote = !stored && status === 'published' ? await remoteItems(language, request.signal) : [];
      if (request.signal.aborted) return;
      const puzzles = playablePuzzles(stored ?? remote, language);
      setCatalog({ language, puzzles: stored || puzzles.length ? puzzles : bundledPuzzles[language] });
    };
    void load();
    return () => request.abort();
  }, [language, status]));

  return catalog?.language === language ? catalog.puzzles : null;
}
