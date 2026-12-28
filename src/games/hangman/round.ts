export const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜß'];
export const maxMisses = 6;

const letterPattern = /^[A-Za-zÄÖÜäöüßẞ]$/u;
const wordPattern = /^[A-Za-zÄÖÜäöüßẞ -]{1,64}$/u;

export type HangmanRound = {
  word: string;
  guesses: readonly string[];
};

export function letterKey(value: string) {
  const letter = value.normalize('NFC');
  if (!letterPattern.test(letter)) return null;
  return letter === 'ß' || letter === 'ẞ' ? 'ß' : letter.toUpperCase();
}

export function normalizeWord(value: string) {
  const word = value.trim().normalize('NFC');
  return wordPattern.test(word) && [...word].some(letterKey) ? word : null;
}

export function startRound(words: readonly string[], previousWord?: string): HangmanRound {
  const candidates = words.length > 1 ? words.filter(word => word !== previousWord) : words;
  const word = candidates[Math.floor(Math.random() * candidates.length)];
  return { word, guesses: [] };
}

export function roundProgress({ word, guesses }: HangmanRound) {
  const letters = [...word].map(letterKey).filter(letter => letter !== null);
  const misses = guesses.filter(letter => !letters.includes(letter)).length;
  const outcome = misses >= maxMisses ? 'lost'
    : letters.every(letter => guesses.includes(letter)) ? 'won' : 'playing';
  return { letters, misses, outcome };
}

export function guessLetter(round: HangmanRound, key: string): HangmanRound {
  const letter = letterKey(key);
  if (!letter || round.guesses.includes(letter) || roundProgress(round).outcome !== 'playing') return round;
  return { ...round, guesses: [...round.guesses, letter] };
}
