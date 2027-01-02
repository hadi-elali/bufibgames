import { bundledWordLists, customCategory, sets, type WordLists } from './words';

export type Config = {
  players: number;
  imposters: number;
  themes: number[];
  level: number;
  minutes: number;
  custom: string[];
  categoryHint: boolean;
  lastChance: boolean;
  ballot: boolean;
  sound: boolean;
};

type Stage = 'deal' | 'clues' | 'vote' | 'ballot' | 'out' | 'tied' | 'guess' | 'end';
type Winner = 'group' | 'spies' | 'spies-manual' | 'stop';

export type Game = {
  word: string;
  displayWord?: string;
  displayHint?: string;
  category: string;
  alive: number[];
  spies: number[];
  names: string[];
  revealIndex: number;
  voteIndex: number;
  counts: number[];
  starter: number | null;
  turn: number;
  lastStarter: number | null;
  seconds: number;
  until: number | null;
  clockStarted: boolean;
  stage: Stage;
  out: number | null;
  winner: Winner | null;
};

export const customIndex = sets.length;
export const allThemes = sets.map((_, index) => index);
export const minuteOptions = [0, 1, 2, 3, 5, 8, 10];

export const defaultConfig = (): Config => ({
  players: 5, imposters: 1, themes: allThemes.slice(), level: 3, minutes: 3, custom: [],
  categoryHint: true, lastChance: false, ballot: false, sound: true,
});

export const maxSpies = (count: number) => Math.min(3, Math.floor((count - 1) / 2));
export const playerName = (name: string | undefined, index: number) => name?.trim() || 'Spieler ' + (index + 1);
export const normalizeEntry = (text: string) => text.replace(/\s+/gu, ' ').trim().normalize('NFC');
export const spiesLeft = (game: Game) => game.alive.filter(id => game.spies.includes(id)).length;

export function cleanWords(text: string) {
  const clean = new Map<string, string>();
  for (const raw of text.split(/[\n,،;]/)) {
    const word = normalizeEntry(raw);
    if (word) clean.set(word.toLocaleLowerCase('de'), word);
  }
  return [...clean.values()];
}

export function pool(config: Config, wordLists: WordLists = bundledWordLists) {
  return config.themes.flatMap(index => {
    if (index === customIndex) {
      return config.custom.map(word => ({ word, category: customCategory }));
    }
    const rows = wordLists[index];
    const words = config.level === 3 ? rows.flat() : rows[config.level];
    return words.map(word => ({ word, category: sets[index].label }));
  });
}

// Keep terms out of the draw until every term in the active pool has been used.
function draw(full: ReturnType<typeof pool>, used: string[], random: () => number) {
  const recent = new Set(used);
  let choices = full.filter(item => !recent.has(item.word));
  if (!choices.length) {
    const last = used.at(-1);
    used.length = 0;
    choices = full.length > 1 ? full.filter(item => item.word !== last) : full;
    if (!choices.length) choices = full;
  }
  if (!choices.length) throw Error('Keine Begriffe ausgewählt');
  const item = choices[Math.floor(random() * choices.length)];
  used.push(item.word);
  return item;
}

export function start(config: Config, names: string[], used: string[], random = Math.random, wordLists?: WordLists): Game {
  if (config.players < 3 || config.players > 16 || config.imposters < 1 ||
      config.imposters > maxSpies(config.players)) throw Error('Ungültige Spielerzahl');
  const phrase = draw(pool(config, wordLists), used, random);
  const alive = Array.from({ length: config.players }, (_, index) => index);
  const order = alive.slice();
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return {
    ...phrase, alive, spies: order.slice(0, config.imposters),
    names: alive.map(id => playerName(names[id], id)), revealIndex: 0,
    turn: 0, lastStarter: null, stage: 'deal', out: null, winner: null,
    voteIndex: 0, counts: [], starter: null, seconds: 0, until: null, clockStarted: false,
  };
}

export function chooseClueStarter(game: Game, random = Math.random) {
  const eligible = game.alive.filter(id => !game.spies.includes(id));
  if (!eligible.length) throw Error('Niemand kann die Hinweisrunde beginnen');
  const alternatives = eligible.filter(id => id !== game.lastStarter);
  const choices = alternatives.length ? alternatives : eligible;
  return choices[Math.floor(random() * choices.length)];
}

export function beginClues(game: Game, config: Config, random = Math.random): Game {
  const starter = chooseClueStarter(game, random);
  return {
    ...game, starter, lastStarter: starter, stage: 'clues', turn: game.turn + 1,
    seconds: config.minutes * 60, until: null, clockStarted: false,
  };
}

export function beginVote(game: Game, config: Config): Game {
  return {
    ...game, stage: config.ballot ? 'ballot' : 'vote', until: null,
    voteIndex: 0, counts: game.names.map(() => 0),
  };
}

export function vote(game: Game, config: Config, person: number): Game {
  if (game.stage !== 'ballot' || game.alive[game.voteIndex] === person ||
      !game.alive.includes(person)) throw Error('Ungültige Stimme');
  const counts = game.counts.slice();
  counts[person]++;
  const voteIndex = game.voteIndex + 1;
  if (voteIndex < game.alive.length) return { ...game, counts, voteIndex };
  const most = Math.max(...counts);
  const winners = game.alive.filter(id => counts[id] === most);
  return resolveVote({ ...game, counts: [], voteIndex }, config, winners.length === 1 ? winners[0] : null);
}

export function resolveVote(game: Game, config: Config, person: number | null): Game {
  if (person === null) return { ...game, out: null, stage: 'tied' };
  if (!game.alive.includes(person)) throw Error('Person spielt nicht mehr mit');
  const next = { ...game, out: person, alive: game.alive.filter(id => id !== person) };
  const left = spiesLeft(next);
  if (!left) return config.lastChance ? { ...next, stage: 'guess' } : finish(next, 'group');
  if (left * 2 >= next.alive.length) return finish(next, 'spies');
  return { ...next, stage: 'out' };
}

export function finish(game: Game, winner: Winner): Game {
  return { ...game, winner, until: null, stage: 'end' };
}

export function secondsLeft(game: Game, now = Date.now()) {
  return game.until === null ? game.seconds : Math.max(0, Math.ceil((game.until - now) / 1000));
}

export function formatTime(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

export function toggleClock(game: Game, now = Date.now()): Game {
  if (game.until !== null) return { ...game, seconds: secondsLeft(game, now), until: null };
  if (game.seconds === 0) return game;
  return { ...game, until: now + game.seconds * 1000, clockStarted: true };
}
