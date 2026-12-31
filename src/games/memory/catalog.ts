import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Language } from '@/game/i18n';

import { readLocalItems, type MemoryItem } from '../content';

export function prepareMemoryItem(item: MemoryItem): MemoryItem {
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  if (!title) throw new Error('Gib dem Deck einen Namen.');
  if (!Array.isArray(item.pairs) || item.pairs.length === 0) {
    throw new Error('Füge mindestens ein Kartenpaar hinzu.');
  }

  const ids = new Set<number>();
  const firstTexts = new Set<string>();
  const secondTexts = new Set<string>();
  const key = (text: string) => text.normalize('NFC').replace(/\s+/gu, ' ').toLowerCase();
  const pairs = item.pairs.map((pair, index) => {
    const first = typeof pair?.first === 'string' ? pair.first.trim() : '';
    const second = typeof pair?.second === 'string' ? pair.second.trim() : '';
    if (!first || !second) throw new Error(`Fülle beide Karten von Paar ${index + 1} aus.`);
    if (!Number.isSafeInteger(pair.id) || ids.has(pair.id)) throw new Error('Ein Kartenpaar ist ungültig.');
    if (firstTexts.has(key(first)) || secondTexts.has(key(second))) {
      throw new Error(`Paar ${index + 1} enthält einen doppelten Kartentext. Die Texte müssen pro Kartenseite eindeutig sein.`);
    }
    ids.add(pair.id);
    firstTexts.add(key(first));
    secondTexts.add(key(second));
    return { id: pair.id, first, second };
  });
  return { ...item, title, pairs };
}

export async function loadMemoryItems(language: Language): Promise<MemoryItem[]> {
  const items = await readLocalItems('memory', language) ?? [];
  return items.flatMap(item => {
    try {
      return [prepareMemoryItem(item)];
    } catch {
      return [];
    }
  });
}

export function useMemoryDecks(language: Language) {
  const [catalog, setCatalog] = useState<{ language: Language; decks: MemoryItem[] } | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    void loadMemoryItems(language).catch(() => []).then(items => {
      if (active) setCatalog({ language, decks: items.filter(item => item.active === true) });
    });
    return () => { active = false; };
  }, [language]));

  return catalog?.language === language ? catalog.decks : null;
}
