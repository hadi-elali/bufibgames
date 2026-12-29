import type { Language } from '@/game/i18n';

import { letterKey } from '@/game/letters';

export { alphabets, letterKey } from '@/game/letters';

export const minMissLimit = 3;
export const maxMissLimit = 10;
export const defaultMissLimit = 6;
export const hangmanLevels = [3, 0, 1, 2] as const;
export type HangmanLevel = (typeof hangmanLevels)[number];

export function isHangmanLevel(value: unknown): value is HangmanLevel {
  return hangmanLevels.some(level => level === value);
}

export function isHangmanMissLimit(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= minMissLimit && value <= maxMissLimit;
}

const separators = new Set([" ", "-", "'", '’', 'ʿ', 'ʾ', '\u200C']);

export type HangmanRound = {
  word: string;
  guesses: readonly string[];
  language: Language;
  missLimit: number;
};

export function normalizeWord(value: string, language: Language) {
  const word = value.trim().normalize('NFC').replace(/[‐‑–]/gu, '-').replace(/\s+/gu, ' ');
  const plain = language === 'ar' || language === 'fa' ? word.replace(/[\u0640\u064B-\u065F\u0670]/gu, '') : word;
  const characters = [...plain];
  if (characters.length > 64 || !characters.some(character => letterKey(character, language))) return null;
  return characters.every(character => separators.has(character) || letterKey(character, language)) ? plain : null;
}

export function startRound(words: readonly string[], language: Language, missLimit: number, previousWord?: string): HangmanRound {
  const candidates = words.length > 1 ? words.filter(word => word !== previousWord) : words;
  const word = candidates[Math.floor(Math.random() * candidates.length)];
  return { word, guesses: [], language, missLimit };
}

export function roundProgress({ word, guesses, language, missLimit }: HangmanRound) {
  const letters = [...word].map(character => letterKey(character, language)).filter(letter => letter !== null);
  const misses = guesses.filter(letter => !letters.includes(letter)).length;
  const outcome = misses >= missLimit ? 'lost'
    : letters.every(letter => guesses.includes(letter)) ? 'won' : 'playing';
  return { letters, misses, outcome };
}

export function guessLetter(round: HangmanRound, key: string): HangmanRound {
  const letter = letterKey(key, round.language);
  if (!letter || round.guesses.includes(letter) || roundProgress(round).outcome !== 'playing') return round;
  return { ...round, guesses: [...round.guesses, letter] };
}
