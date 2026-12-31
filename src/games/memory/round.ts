import type { Language } from '@/game/i18n';

import type { MemoryItem } from '../content';

type CardKind = 'name' | 'title';
type Pair = {
  imam?: number;
  text: Record<'latin' | 'ar' | 'fa', readonly [name: string, title: string]>;
};

const imamAli: Pair = {
  imam: 1,
  text: {
    latin: ['Imam Ali', 'Amir al-Mu’minin'],
    ar: ['الإمام علي', 'أمير المؤمنين'],
    fa: ['امام علی', 'امیرالمؤمنین'],
  },
};

// Names and titles follow the Twelver list in Al-Mizan, Volume 1, Appendix A.
const pairs = [
  { text: {
    latin: ['Prophet Muhammad', 'Al-Mustafa'],
    ar: ['النبي محمد', 'المصطفى'],
    fa: ['پیامبر محمد', 'المصطفی'],
  } },
  { text: {
    latin: ['Fatima', 'Az-Zahra'],
    ar: ['فاطمة', 'الزهراء'],
    fa: ['فاطمه', 'زهرا'],
  } },
  imamAli,
  { imam: 2, text: {
    latin: ['Imam Hasan ibn Ali', 'Al-Mujtaba'],
    ar: ['الإمام الحسن بن علي', 'المجتبى'],
    fa: ['امام حسن بن علی', 'مجتبی'],
  } },
  { imam: 3, text: {
    latin: ['Imam Husain ibn Ali', 'Sayyid ash-Shuhada'],
    ar: ['الإمام الحسين بن علي', 'سيد الشهداء'],
    fa: ['امام حسین بن علی', 'سیدالشهدا'],
  } },
  { imam: 4, text: {
    latin: ['Imam Ali ibn al-Husain', 'Zain al-Abidin'],
    ar: ['الإمام علي بن الحسين', 'زين العابدين'],
    fa: ['امام علی بن حسین', 'زین‌العابدین'],
  } },
  { imam: 5, text: {
    latin: ['Imam Muhammad ibn Ali', 'Al-Baqir'],
    ar: ['الإمام محمد بن علي', 'الباقر'],
    fa: ['امام محمد بن علی', 'باقر'],
  } },
  { imam: 6, text: {
    latin: ['Imam Ja’far ibn Muhammad', 'As-Sadiq'],
    ar: ['الإمام جعفر بن محمد', 'الصادق'],
    fa: ['امام جعفر بن محمد', 'صادق'],
  } },
  { imam: 7, text: {
    latin: ['Imam Musa ibn Ja’far', 'Al-Kazim'],
    ar: ['الإمام موسى بن جعفر', 'الكاظم'],
    fa: ['امام موسی بن جعفر', 'کاظم'],
  } },
  { imam: 8, text: {
    latin: ['Imam Ali ibn Musa', 'Ar-Rida'],
    ar: ['الإمام علي بن موسى', 'الرضا'],
    fa: ['امام علی بن موسی', 'رضا'],
  } },
  { imam: 9, text: {
    latin: ['Imam Muhammad ibn Ali', 'Al-Jawad'],
    ar: ['الإمام محمد بن علي', 'الجواد'],
    fa: ['امام محمد بن علی', 'جواد'],
  } },
  { imam: 10, text: {
    latin: ['Imam Ali ibn Muhammad', 'Al-Hadi'],
    ar: ['الإمام علي بن محمد', 'الهادي'],
    fa: ['امام علی بن محمد', 'هادی'],
  } },
  { imam: 11, text: {
    latin: ['Imam Hasan ibn Ali', 'Al-Askari'],
    ar: ['الإمام الحسن بن علي', 'العسكري'],
    fa: ['امام حسن بن علی', 'عسکری'],
  } },
  { imam: 12, text: {
    latin: ['Imam Muhammad ibn al-Hasan', 'Al-Mahdi'],
    ar: ['الإمام محمد بن الحسن', 'المهدي'],
    fa: ['امام محمد بن حسن', 'مهدی'],
  } },
] as const satisfies readonly Pair[];

export const shortMemorySize = 7;
export const fullMemorySize = pairs.length;
export type MemorySize = typeof shortMemorySize | typeof fullMemorySize;

export function isMemorySize(value: unknown): value is MemorySize {
  return value === shortMemorySize || value === fullMemorySize;
}

export function memoryRoundSize(size: MemorySize, pairCount: number) {
  return size === shortMemorySize ? Math.min(shortMemorySize, pairCount) : pairCount;
}

export type MemoryCard = { id: string; pair: number; kind: CardKind };
export type MemoryRound = {
  deck: MemoryItem | null;
  cards: MemoryCard[];
  open: MemoryCard[];
  matched: number[];
  moves: number;
};

function localizedPair(pair: Pair, language: Language) {
  return pair.text[language === 'ar' || language === 'fa' ? language : 'latin'];
}

export function memoryExample(language: Language) {
  return localizedPair(imamAli, language);
}

export function memoryFace(card: MemoryCard, language: Language, deck: MemoryItem | null = null) {
  if (deck) {
    const pair = deck.pairs[card.pair];
    return { text: card.kind === 'name' ? pair.first : pair.second };
  }
  const pair: Pair = pairs[card.pair];
  const [name, title] = localizedPair(pair, language);
  return card.kind === 'name' ? { text: name, imam: pair.imam } : { text: title };
}

function shuffled<T>(items: readonly T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function createMemoryRound(size: MemorySize, deck: MemoryItem | null = null): MemoryRound {
  const pairCount = deck?.pairs.length ?? fullMemorySize;
  const selected = shuffled(Array.from({ length: pairCount }, (_, index) => index))
    .slice(0, memoryRoundSize(size, pairCount));
  const kinds = ['name', 'title'] as const;
  const cards = shuffled(selected.flatMap(pair => kinds.map(kind => ({ id: `${pair}-${kind}`, pair, kind }))));
  return { deck, cards, open: [], matched: [], moves: 0 };
}

export function revealMemoryCard(round: MemoryRound, card: MemoryCard): MemoryRound {
  const [first, second] = round.open;
  if (second || first === card || round.matched.includes(card.pair) || !round.cards.includes(card)) return round;
  if (!first) return { ...round, open: [card] };
  const moves = round.moves + 1;
  if (first.pair === card.pair) return { ...round, moves, open: [], matched: [...round.matched, card.pair] };
  return { ...round, moves, open: [first, card] };
}
