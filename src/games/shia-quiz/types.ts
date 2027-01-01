import type { Language } from '@/game/i18n';

export const avatars = {
  lion: '🦁', fox: '🦊', falcon: '🦅', cat: '🐈', owl: '🦉', panther: '🐈‍⬛',
} as const;
export type Avatar = keyof typeof avatars;
type Seat = 1 | 2;
type OptionId = 'a' | 'b' | 'c' | 'd';
export type Labels = Partial<Record<Language, string>> & { de: string };
export type Outcome = 'correct' | 'wrong' | 'timeout';

export type Source = { work: string; edition: string; location: string; url: string | null };
type Card = {
  position: number;
  prompt: string;
  category: Labels;
  difficulty: number;
  options: { id: OptionId; text: string }[];
};
export type LiveCard = Card & { deadline: string; seen: boolean };
export type ReviewCard = Card & {
  correct: OptionId;
  explanation: string;
  sources: Source[];
  historicalSource: { label: string; url: string | null } | null;
  basePosition: number | null;
  answer: OptionId | null;
  outcome: Outcome;
  points: number;
};
export type RecapCard = ReviewCard & { otherAnswer: OptionId | null; otherOutcome: Outcome };

export type Score = {
  points: number; played: number; correct: number; wrong: number; timeouts: number;
  streak: number; bestStreak: number; gold: Outcome | null;
  topics: { category: string; labels: Labels; hits: number; played: number }[];
  rounds: { round: number; points: number; hits: number }[];
};
export type Duel = {
  room: string; code: string; demo: boolean; language: Language;
  seat: Seat; duel: number; round: number; position: number; version: number; ready: boolean; rematch: boolean;
  bothOnBoard: boolean; chooser: Seat | null;
  members: { seat: Seat; name: string; avatar: Avatar; rematch: boolean | null }[];
  topics: { id: string; labels: Labels }[];
  currentTopic: Labels | null;
  ownScore: Score; otherScore: Score;
  recap: RecapCard[] | null;
} & (
  | { stage: 'lobby' | 'choose' | 'finished'; phase: 'board'; card: null }
  | { stage: 'round'; phase: 'board' | 'start'; card: null }
  | { stage: 'round'; phase: 'question'; card: LiveCard }
  | { stage: 'round'; phase: 'reveal'; card: LiveCard & ReviewCard }
);
