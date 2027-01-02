import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import { isCrosswordLevel, type CrosswordLevel } from '@/games/crossword/round';
import { isRoundCount, isTurnTime, type TurnTime } from '@/games/erklaers/round';
import { isHangmanLevel, isHangmanMissLimit, type HangmanLevel } from '@/games/hangman/round';
import { isVerseRainSpeed, type VerseRainSpeed } from '@/games/verse-rain/round';
import { isMemorySize, type MemorySize } from '@/games/memory/round';

import { chooseClueStarter, customIndex, defaultConfig, maxSpies, minuteOptions, pool, type Config, type Game } from './game';
import { defaultLanguage, isLanguage, type Language } from './i18n';

export type Session = {
  config: Config;
  game: Game | null;
  names: string[];
  used: string[];
  language: Language;
  tasbihLevel?: HangmanLevel;
  tasbihMissLimit?: number;
  crosswordLevel?: CrosswordLevel;
  verseRainSpeed?: VerseRainSpeed;
  memorySize?: MemorySize;
  erklaersSeconds?: TurnTime;
  erklaersRounds?: number;
};

export const freshSession = (): Session => ({ config: defaultConfig(), game: null, names: [], used: [], language: defaultLanguage });
const storageKey = 'shia-imposter-native-v1';
const webStorageKey = 'shia-imposter-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function integer(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string');
}

function validConfig(value: unknown): value is Config {
  if (!isRecord(value)) return false;
  return integer(value.players, 3, 16) && integer(value.imposters, 1, maxSpies(value.players)) &&
    integer(value.level, 0, 3) && minuteOptions.some(option => option === value.minutes) &&
    Array.isArray(value.themes) && value.themes.length > 0 &&
    value.themes.every(id => integer(id, 0, customIndex)) && strings(value.custom) &&
    (!value.themes.includes(customIndex) || value.custom.length >= 2) &&
    ['categoryHint', 'lastChance', 'ballot', 'sound'].every(key => typeof value[key] === 'boolean');
}

function validGame(value: unknown, config: Config): value is Game {
  if (!isRecord(value)) return false;
  const maxId = config.players - 1;
  const isId = (id: unknown) => integer(id, 0, maxId);
  const ids = (list: unknown): list is number[] => Array.isArray(list) && list.length > 0 &&
    list.every(isId) && new Set(list).size === list.length;
  const { stage, word, category, names, alive, spies, counts, voteIndex, revealIndex, starter, lastStarter, out, until, winner } = value;
  return typeof stage === 'string' && ['deal', 'clues', 'vote', 'ballot', 'out', 'tied', 'guess', 'end'].includes(stage) &&
    typeof word === 'string' && typeof category === 'string' &&
    (value.displayWord === undefined || typeof value.displayWord === 'string') &&
    (value.displayHint === undefined || typeof value.displayHint === 'string') &&
    strings(names) && names.length === config.players && ids(alive) && ids(spies) && spies.length === config.imposters &&
    integer(revealIndex, 0, stage === 'deal' ? maxId : config.players) &&
    integer(voteIndex, 0, stage === 'ballot' ? alive.length - 1 : config.players) &&
    Array.isArray(counts) && (stage !== 'ballot' || counts.length === config.players) &&
    counts.every(count => integer(count, 0, config.players)) &&
    (stage === 'clues' ? isId(starter) && alive.some(id => !spies.includes(id)) : starter === null || isId(starter)) &&
    (lastStarter === null || isId(lastStarter)) && (stage === 'out' ? isId(out) : out === null || isId(out)) &&
    (until === null || (stage === 'clues' && integer(until, 0, Number.MAX_SAFE_INTEGER))) &&
    integer(value.seconds, 0, config.minutes * 60) && integer(value.turn, 0, Number.MAX_SAFE_INTEGER) &&
    typeof value.clockStarted === 'boolean' &&
    (stage === 'end'
      ? winner === 'stop' || winner === 'group' || winner === 'spies' || winner === 'spies-manual'
      : winner === null);
}

export async function loadSession(): Promise<Session> {
  const fallback = freshSession();
  try {
    if (Platform.OS === 'web') {
      fallback.config.sound = window.localStorage.getItem(webStorageKey + '-sound') !== 'off';
      const language = window.localStorage.getItem(webStorageKey + '-language');
      if (isLanguage(language)) fallback.language = language;
      const level = Number(window.localStorage.getItem(webStorageKey + '-tasbih-level') ?? NaN);
      if (isHangmanLevel(level)) fallback.tasbihLevel = level;
      const missLimit = Number(window.localStorage.getItem(webStorageKey + '-tasbih-miss-limit') ?? NaN);
      if (isHangmanMissLimit(missLimit)) fallback.tasbihMissLimit = missLimit;
      const crosswordLevel = Number(window.localStorage.getItem(webStorageKey + '-crossword-level') ?? NaN);
      if (isCrosswordLevel(crosswordLevel)) fallback.crosswordLevel = crosswordLevel;
      const verseRainSpeed = window.localStorage.getItem(webStorageKey + '-verse-rain-speed');
      if (isVerseRainSpeed(verseRainSpeed)) fallback.verseRainSpeed = verseRainSpeed;
      const memorySize = Number(window.localStorage.getItem(webStorageKey + '-memory-size') ?? NaN);
      if (isMemorySize(memorySize)) fallback.memorySize = memorySize;
      const erklaersSeconds = Number(window.localStorage.getItem(webStorageKey + '-erklaers-seconds'));
      if (isTurnTime(erklaersSeconds)) fallback.erklaersSeconds = erklaersSeconds;
      const erklaersRounds = Number(window.localStorage.getItem(webStorageKey + '-erklaers-rounds'));
      if (isRoundCount(erklaersRounds)) fallback.erklaersRounds = erklaersRounds;
    }
    const raw = Platform.OS === 'web' ? window.sessionStorage.getItem(webStorageKey) : await AsyncStorage.getItem(storageKey);
    const saved: unknown = raw && JSON.parse(raw);
    if (isRecord(saved) && validConfig(saved.config) && pool(saved.config).length &&
        strings(saved.names) && strings(saved.used)) {
      const savedGame = normalizeWebGame(saved.game);
      return {
        config: Platform.OS === 'web' ? { ...saved.config, sound: fallback.config.sound } : saved.config,
        game: validGame(savedGame, saved.config) ? restoreClueStarter(savedGame) : null,
        names: saved.names,
        used: saved.used,
        language: Platform.OS !== 'web' && isLanguage(saved.language) ? saved.language : fallback.language,
        tasbihLevel: fallback.tasbihLevel ?? (isHangmanLevel(saved.tasbihLevel) ? saved.tasbihLevel : undefined),
        tasbihMissLimit: fallback.tasbihMissLimit ?? (isHangmanMissLimit(saved.tasbihMissLimit) ? saved.tasbihMissLimit : undefined),
        crosswordLevel: fallback.crosswordLevel ?? (isCrosswordLevel(saved.crosswordLevel) ? saved.crosswordLevel : undefined),
        verseRainSpeed: fallback.verseRainSpeed ?? (isVerseRainSpeed(saved.verseRainSpeed) ? saved.verseRainSpeed : undefined),
        memorySize: fallback.memorySize ?? (isMemorySize(saved.memorySize) ? saved.memorySize : undefined),
        erklaersSeconds: fallback.erklaersSeconds ?? (isTurnTime(saved.erklaersSeconds) ? saved.erklaersSeconds : undefined),
        erklaersRounds: fallback.erklaersRounds ?? (isRoundCount(saved.erklaersRounds) ? saved.erklaersRounds : undefined),
      };
    }
  } catch {
    // Play is still available when local storage is unavailable or unreadable.
  }
  return fallback;
}

function restoreClueStarter(game: Game): Game {
  if (game.stage !== 'clues' ||
      (game.starter !== null && game.alive.includes(game.starter) && !game.spies.includes(game.starter))) return game;
  const starter = chooseClueStarter(game);
  return { ...game, starter, lastStarter: starter };
}

function normalizeWebGame(value: unknown) {
  if (Platform.OS !== 'web' || !isRecord(value)) return value;
  // The standalone HTML initializes these fields when their stage first starts.
  return { voteIndex: 0, counts: [], starter: null, seconds: 0, until: null, clockStarted: false, winner: null, ...value };
}

export async function saveSession(session: Session) {
  try {
    const serialized = JSON.stringify(session);
    if (Platform.OS === 'web') {
      window.sessionStorage.setItem(webStorageKey, serialized);
      window.localStorage.setItem(webStorageKey + '-sound', session.config.sound ? 'on' : 'off');
      window.localStorage.setItem(webStorageKey + '-language', session.language);
      if (session.tasbihLevel !== undefined) window.localStorage.setItem(webStorageKey + '-tasbih-level', String(session.tasbihLevel));
      if (session.tasbihMissLimit !== undefined) window.localStorage.setItem(webStorageKey + '-tasbih-miss-limit', String(session.tasbihMissLimit));
      if (session.crosswordLevel !== undefined) {
        window.localStorage.setItem(webStorageKey + '-crossword-level', String(session.crosswordLevel));
      }
      if (session.verseRainSpeed !== undefined) {
        window.localStorage.setItem(webStorageKey + '-verse-rain-speed', session.verseRainSpeed);
      }
      if (session.memorySize !== undefined) window.localStorage.setItem(webStorageKey + '-memory-size', String(session.memorySize));
      if (session.erklaersSeconds !== undefined) {
        window.localStorage.setItem(webStorageKey + '-erklaers-seconds', String(session.erklaersSeconds));
      }
      if (session.erklaersRounds !== undefined) {
        window.localStorage.setItem(webStorageKey + '-erklaers-rounds', String(session.erklaersRounds));
      }
    } else await AsyncStorage.setItem(storageKey, serialized);
  } catch {
    // Keep playing if writes are disabled or the device is out of space.
  }
}
