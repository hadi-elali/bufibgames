import { isLanguage, languages, type Language } from '@/game/i18n';
import { loadImposterItems } from '@/game/word-catalog';
import { storeItem, type CatalogGame, type Entry, type Item } from '@/games/content';
import { loadCrosswordItems, puzzleFromItem } from '@/games/crossword/catalog';
import { loadHangmanItems } from '@/games/hangman/catalog';
import { normalizeWord } from '@/games/hangman/round';
import { loadMemoryItems, prepareMemoryItem } from '@/games/memory/catalog';

export const gameNames: Record<CatalogGame, string> = {
  'shia-imposter': 'Shia Imposter',
  hangman: 'Hangmann',
  crossword: 'Kreuzworträtsel',
  memory: 'Ahlul Bayt Memory',
};

export const itemNouns: Record<CatalogGame, string> = {
  'shia-imposter': 'Begriff',
  hangman: 'Wort',
  crossword: 'Rätsel',
  memory: 'Deck',
};

export const adminGames = Object.keys(gameNames).filter((game): game is CatalogGame => game in gameNames);
export const contentLanguages = Object.keys(languages).filter(isLanguage);
export const difficulties = ['Leicht', 'Mittel', 'Schwer'];
export const blankEntry: Entry = { row: '1', column: '1', direction: 'across', clue: '', solution: '' };

export function newItem(game: CatalogGame): Item {
  const base = { id: null, difficulty: 0, active: true };
  switch (game) {
    case 'shia-imposter': return { ...base, game, translations: [] };
    case 'hangman': return { ...base, game, word: '' };
    case 'crossword': return { ...base, game, title: '', entries: [blankEntry, { ...blankEntry, direction: 'down' }] };
    case 'memory': return { id: null, active: true, game, title: '', pairs: [{ id: 1, first: '', second: '' }] };
  }
}

export function itemTitle(item: Item) {
  switch (item.game) {
    case 'shia-imposter': return item.translations.find(row => row.language_code === 'de')?.word ?? 'Begriff ohne deutschen Namen';
    case 'hangman': return item.word;
    case 'crossword':
    case 'memory': return item.title;
  }
}

function contentForSave(item: Item, language: Language): Item {
  switch (item.game) {
    case 'shia-imposter': {
      const translations = item.translations.map(row => ({ ...row, word: row.word.trim(), hint: row.hint?.trim() || null }));
      if (!translations.some(row => row.language_code === 'de' && row.word)) {
        throw new Error('Gib mindestens einen deutschen Begriff ein.');
      }
      if (translations.some(row => !row.word && row.hint)) {
        throw new Error('Ein Tipp braucht einen Begriff in derselben Sprache.');
      }
      return { ...item, translations: translations.filter(row => row.word) };
    }
    case 'hangman': {
      const word = normalizeWord(item.word, language);
      if (!word) throw new Error('Gib ein Wort ein, das sich mit dem Alphabet dieser Sprache spielen lässt.');
      return { ...item, word };
    }
    case 'crossword':
      if (!puzzleFromItem(item, language)) {
        throw new Error('Prüfe das Raster. Mindestens zwei Wörter müssen zusammenhängen und an Kreuzungen übereinstimmen. Lösungen haben keine Leerzeichen.');
      }
      return {
        ...item, title: item.title.trim(),
        entries: item.entries.map(entry => ({ ...entry, clue: entry.clue.trim(), solution: entry.solution.trim() })),
      };
    case 'memory': return prepareMemoryItem(item);
  }
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Die Inhalte konnten nicht gelesen oder gespeichert werden.';
}

export function listItems(game: CatalogGame, scope: string, signal: AbortSignal): Promise<Item[]> {
  if (game === 'shia-imposter') return loadImposterItems(scope, signal);
  if (!isLanguage(scope)) return Promise.resolve([]);
  switch (game) {
    case 'hangman': return loadHangmanItems(scope, signal);
    case 'crossword': return loadCrosswordItems(scope, signal);
    case 'memory': return loadMemoryItems(scope);
  }
}

export function saveItem(item: Item, scope: string, items: Item[]) {
  return storeItem(contentForSave(item, scope as Language), scope, items);
}
