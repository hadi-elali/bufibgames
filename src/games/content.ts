import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Language } from '@/game/i18n';

import { catalogTimeoutMs } from './status';

type BaseItem = {
  id: string | null;
  active: boolean;
};
type RatedItem = BaseItem & { difficulty: number };

export type Translation = { language_code: Language; word: string; hint: string | null };
export type Entry = {
  row: string;
  column: string;
  direction: 'across' | 'down';
  clue: string;
  solution: string;
};

export type TermItem = RatedItem & { game: 'shia-imposter'; translations: Translation[] };
export type HangmanItem = RatedItem & { game: 'hangman'; word: string };
export type PuzzleItem = RatedItem & { game: 'crossword'; title: string; entries: Entry[] };
export type MemoryPair = { id: number; first: string; second: string };
export type MemoryItem = BaseItem & { game: 'memory'; title: string; pairs: MemoryPair[] };
export type Item = TermItem | HangmanItem | PuzzleItem | MemoryItem;
export type CatalogGame = Item['game'];

const keyFor = (game: CatalogGame, scope: string) => `shia-imposter:content:v1:${game}:${scope}`;
const writes = new Map<string, Promise<unknown>>();

export async function readLocalItems<Game extends CatalogGame>(game: Game, scope: string): Promise<Extract<Item, { game: Game }>[] | null> {
  const raw = await AsyncStorage.getItem(keyFor(game, scope));
  if (raw === null) return null;
  try {
    const items = JSON.parse(raw);
    return Array.isArray(items) && items.every(item => item?.game === game && typeof item.id === 'string') ? items : null;
  } catch {
    return null;
  }
}

export async function storeItem(item: Item, scope: string, initialItems: Item[]) {
  const key = keyFor(item.game, scope);
  const previous = writes.get(key) ?? Promise.resolve();
  const write = previous.catch(() => {}).then(async () => {
    const items = await readLocalItems(item.game, scope) ?? initialItems;
    const saved = { ...item, id: item.id ?? `local-${Date.now()}-${Math.random().toString(36).slice(2)}` };
    const next = item.id === null ? [...items, saved] : items.map(row => row.id === item.id ? saved : row);
    if (item.id !== null && !items.some(row => row.id === item.id)) {
      throw new Error('Der Eintrag hat sich geändert. Öffne die Liste erneut.');
    }
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
  writes.set(key, write);
  try {
    return await write;
  } finally {
    if (writes.get(key) === write) writes.delete(key);
  }
}

export async function loadPublicItems<Row>(signal: AbortSignal, load: (signal: AbortSignal) => Promise<Row[]>): Promise<Row[]> {
  if (signal.aborted) return [];
  const request = new AbortController();
  const abort = () => request.abort();
  const timer = setTimeout(abort, catalogTimeoutMs);
  signal.addEventListener('abort', abort);
  try {
    return await load(request.signal);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}
