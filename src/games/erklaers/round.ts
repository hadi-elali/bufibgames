import { cardIds } from './cards';

export const turnTimes = [30, 60, 90, 120] as const;
export const minRounds = 1;
export const maxRounds = 10;
export const teamIds = [0, 1] as const;

export type TurnTime = (typeof turnTimes)[number];
export type Team = (typeof teamIds)[number];
export type TeamNames = readonly [string, string];
type Scores = readonly [number, number];
type Stage =
  | { phase: 'handoff'; startAfter: number }
  | { phase: 'playing'; deadline: number; nextActionAt: number }
  | { phase: 'summary' }
  | { phase: 'finished' };

export type Match = {
  names: TeamNames;
  seconds: TurnTime;
  rounds: number;
  turn: number;
  scores: Scores;
  deck: typeof cardIds;
  nextCard: number;
  stage: Stage;
};

const repeatTapMs = 320;

export function isTurnTime(value: unknown): value is TurnTime {
  return turnTimes.some(time => time === value);
}

export function isRoundCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= minRounds && value <= maxRounds;
}

export function activeTeam(turn: number): Team {
  return turn % teamIds.length === 0 ? 0 : 1;
}

function shuffleDeck() {
  const deck = [...cardIds];
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  return deck;
}

function draw(match: Match): Match {
  if (match.nextCard < match.deck.length) return { ...match, nextCard: match.nextCard + 1 };

  const deck = shuffleDeck();
  if (deck[0] === match.deck[match.deck.length - 1]) [deck[0], deck[1]] = [deck[1], deck[0]];
  return { ...match, deck, nextCard: 1 };
}

export function createMatch(names: TeamNames, seconds: TurnTime, rounds: number, now: number): Match {
  return {
    names: [names[0].trim(), names[1].trim()], seconds, rounds, turn: 0, scores: [0, 0],
    deck: shuffleDeck(), nextCard: 0, stage: { phase: 'handoff', startAfter: now + repeatTapMs },
  };
}

export function startTurn(match: Match, now: number): Match {
  if (match.stage.phase !== 'handoff' || now < match.stage.startAfter) return match;
  return {
    ...draw(match),
    stage: { phase: 'playing', deadline: now + match.seconds * 1000, nextActionAt: now + repeatTapMs },
  };
}

export function expireTurn(match: Match, now: number): Match {
  if (match.stage.phase !== 'playing' || now < match.stage.deadline) return match;
  return { ...match, stage: { phase: match.turn + 1 === match.rounds * teamIds.length ? 'finished' : 'summary' } };
}

export function playCard(match: Match, guessed: boolean, now: number): Match {
  if (match.stage.phase !== 'playing') return match;
  if (now >= match.stage.deadline) return expireTurn(match, now);
  if (now < match.stage.nextActionAt) return match;

  const scores = [...match.scores] as [number, number];
  if (guessed) scores[activeTeam(match.turn)]++;
  return { ...draw(match), scores, stage: { ...match.stage, nextActionAt: now + repeatTapMs } };
}

export function nextTurn(match: Match, now: number): Match {
  if (match.stage.phase !== 'summary') return match;
  return { ...match, turn: match.turn + 1, stage: { phase: 'handoff', startAfter: now + repeatTapMs } };
}

export function winningTeam([first, second]: Scores): Team | null {
  if (first === second) return null;
  return first > second ? 0 : 1;
}
