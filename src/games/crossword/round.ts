import type { Language } from '@/game/i18n';
import { letterKey } from '@/game/letters';

type Direction = 'across' | 'down';
type Position = { row: number; column: number };
type EntrySource = Position & { direction: Direction; solution: string; clue: string };
type Clue = { direction: Direction; number: number; text: string; cells: string[] };
type Cell = Position & { id: string; solution: string; number?: number; clues: number[] };

export type CrosswordPuzzle = {
  id: string;
  title: string;
  difficulty: number;
  clues: Clue[];
  cells: Record<string, Cell>;
  grid: (Cell | undefined)[][];
};

export const allCrosswordLevels = 3;
export const crosswordLevels = [allCrosswordLevels, 0, 1, 2] as const;
export type CrosswordLevel = (typeof crosswordLevels)[number];

export function isCrosswordLevel(value: unknown): value is CrosswordLevel {
  return crosswordLevels.some(level => level === value);
}

const maxGridSize = 15;
const cellId = (row: number, column: number) => `${row},${column}`;
const steps: Record<Direction, readonly [number, number]> = { across: [0, 1], down: [1, 0] };

export function buildPuzzle(language: Language, id: string, title: string, difficulty: number, entries: EntrySource[]) {
  if (entries.length < 2 || !title.trim() || ![0, 1, 2].includes(difficulty)) return null;
  if (entries.some(({ row, column, direction, clue }) =>
    !Number.isInteger(row) || row < 1 || !Number.isInteger(column) || column < 1 ||
    (direction !== 'across' && direction !== 'down') || !clue.trim())) return null;

  const top = Math.min(...entries.map(entry => entry.row));
  const start = Math.min(...entries.map(entry => entry.column));
  const ordered = [...entries].sort((a, b) => a.row - b.row || a.column - b.column);
  const cells: CrosswordPuzzle['cells'] = {};
  const clues: Clue[] = [];
  let number = 0;
  let height = 0;
  let width = 0;
  let lastStart = '';

  for (const entry of ordered) {
    const [rowStep, columnStep] = steps[entry.direction];
    const letters = [...entry.solution.normalize('NFC').replace(/[\u0640\u064B-\u065F\u0670]/gu, '')]
      .map(letter => letterKey(letter, language));
    if (letters.length < 2) return null;
    const clue: Clue = { direction: entry.direction, number, text: entry.clue.trim(), cells: [] };
    const row = entry.row - top;
    const column = entry.column - start;
    const first = cellId(row, column);
    if (first !== lastStart) {
      number += 1;
      lastStart = first;
    }
    clue.number = number;

    for (const [offset, letter] of letters.entries()) {
      const y = row + offset * rowStep;
      const x = column + offset * columnStep;
      if (!letter || y >= maxGridSize || x >= maxGridSize) return null;
      const key = cellId(y, x);
      const cell = cells[key] ?? { id: key, row: y, column: x, solution: letter, clues: [] };
      if (cell.solution !== letter || cell.clues.some(index => clues[index].direction === entry.direction)) return null;
      cell.clues.push(clues.length);
      if (offset === 0) cell.number = number;
      cells[key] = cell;
      clue.cells.push(key);
      height = Math.max(height, y + 1);
      width = Math.max(width, x + 1);
    }
    clues.push(clue);
  }

  // Every adjacent pair of cells must belong to a clue in that direction.
  for (const cell of Object.values(cells)) {
    for (const [rowStep, columnStep] of Object.values(steps)) {
      const next = cells[cellId(cell.row + rowStep, cell.column + columnStep)];
      if (next && !cell.clues.some(index => next.clues.includes(index))) return null;
    }
  }

  const connected = new Set([0]);
  for (const index of connected) {
    for (const key of clues[index].cells) {
      for (const crossing of cells[key].clues) connected.add(crossing);
    }
  }
  if (connected.size !== clues.length) return null;

  const grid = Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) => cells[cellId(row, column)]));
  return { id, title: title.trim(), difficulty, clues, cells, grid } satisfies CrosswordPuzzle;
}

export type CrosswordRound = {
  clue: number;
  cell: string;
  letters: Record<string, string>;
  checked: boolean;
};

export function startPuzzle(puzzle: CrosswordPuzzle): CrosswordRound {
  return { clue: 0, cell: puzzle.clues[0].cells[0], letters: {}, checked: false };
}

export function selectClue(puzzle: CrosswordPuzzle, round: CrosswordRound, clue: number): CrosswordRound {
  const cells = puzzle.clues[clue].cells;
  return { ...round, clue, cell: cells.find(id => !round.letters[id]) ?? cells[0] };
}

export function selectCell(puzzle: CrosswordPuzzle, round: CrosswordRound, cell: string): CrosswordRound {
  const { clues } = puzzle.cells[cell];
  const current = clues.includes(round.clue) ? round.clue : clues[0];
  const clue = cell === round.cell ? clues.find(index => index !== current) ?? current : current;
  return { ...round, cell, clue };
}

export function moveCell(puzzle: CrosswordPuzzle, round: CrosswordRound, rowStep: number, columnStep: number): CrosswordRound {
  const { row, column } = puzzle.cells[round.cell];
  const next = puzzle.cells[cellId(row + rowStep, column + columnStep)];
  if (!next) return round;
  const direction = columnStep === 0 ? 'down' : 'across';
  const clue = next.clues.find(index => puzzle.clues[index].direction === direction) ?? next.clues[0];
  return { ...round, cell: next.id, clue };
}

export function editCell(puzzle: CrosswordPuzzle, round: CrosswordRound, letter: string | null): CrosswordRound {
  const cells = puzzle.clues[round.clue].cells;
  const index = cells.indexOf(round.cell);
  const letters = { ...round.letters };
  if (letter) {
    letters[round.cell] = letter;
    return { ...round, letters, checked: false, cell: cells[index + 1] ?? round.cell };
  }

  const cell = letters[round.cell] ? round.cell : cells[index - 1] ?? round.cell;
  delete letters[cell];
  return { ...round, letters, checked: false, cell };
}

export function puzzleProgress(puzzle: CrosswordPuzzle, round: CrosswordRound) {
  const filled = Object.keys(round.letters).length;
  const total = Object.keys(puzzle.cells).length;
  const wrong = new Set<string>();
  if (round.checked) {
    for (const [id, letter] of Object.entries(round.letters)) {
      if (puzzle.cells[id].solution !== letter) wrong.add(id);
    }
  }
  return { filled, total, wrong, won: round.checked && filled === total && wrong.size === 0 };
}
