import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

import { normalizeWord } from './round';

const bundledWords = ['Apfelsaft', 'Bücherei', 'Frühstück', 'Grüner Tee', 'Regenbogen', 'Schlüssel', 'Straße', 'U-Bahn'];
const timeoutMs = 4000;
type HangmanStatus = 'loading' | 'coming_soon' | 'published' | 'hidden';

export function canPlayHangman(status: HangmanStatus) {
  return status === 'published' || (__DEV__ && status === 'coming_soon');
}

export function useHangmanStatus() {
  const [status, setStatus] = useState<HangmanStatus>(supabase ? 'loading' : 'coming_soon');

  useFocusEffect(useCallback(() => {
    const client = supabase;
    if (!client) return;

    const request = new AbortController();
    const timer = setTimeout(() => {
      request.abort();
      setStatus('coming_soon');
    }, timeoutMs);

    async function refresh() {
      try {
        const { data, error } = await client!.schema('public').from('games')
          .select('status').eq('id', 'hangman').abortSignal(request.signal).maybeSingle();
        if (request.signal.aborted) return;
        if (error) setStatus('coming_soon');
        else if (!data || data.status === 'hidden') setStatus('hidden');
        else setStatus(data.status === 'published' ? 'published' : 'coming_soon');
      } catch {
        if (!request.signal.aborted) setStatus('coming_soon');
      } finally {
        clearTimeout(timer);
      }
    }

    void refresh();
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, []));

  return status;
}

export function useHangmanWords(status: HangmanStatus) {
  const [words, setWords] = useState<string[] | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client || status !== 'published') return;

    const request = new AbortController();
    const timer = setTimeout(() => {
      request.abort();
      setWords(bundledWords);
    }, timeoutMs);

    async function load() {
      try {
        const { data, error } = await client!.schema('public').from('hangman_words')
          .select('word').eq('language_code', 'de').eq('active', true).abortSignal(request.signal);
        if (request.signal.aborted) return;
        const playable = error ? [] : [...new Set(data?.flatMap(({ word }) => {
          const normalized = normalizeWord(word);
          return normalized ? [normalized] : [];
        }))];
        setWords(playable.length ? playable : bundledWords);
      } catch {
        if (!request.signal.aborted) setWords(bundledWords);
      } finally {
        clearTimeout(timer);
      }
    }

    void load();
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [status]);

  return status === 'published' ? words : bundledWords;
}
