import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { supabase } from '@/lib/supabase';

export const catalogTimeoutMs = 4000;
export type GameStatus = 'loading' | 'coming_soon' | 'published' | 'hidden';

export function canPlayGame(status: GameStatus) {
  return status === 'published' || (__DEV__ && status === 'coming_soon');
}

export function useGameStatus(gameId: string) {
  const [status, setStatus] = useState<GameStatus>('loading');

  useFocusEffect(useCallback(() => {
    const client = supabase;
    if (!client) {
      setStatus('coming_soon');
      return;
    }

    const request = new AbortController();
    const timer = setTimeout(() => {
      request.abort();
      setStatus('coming_soon');
    }, catalogTimeoutMs);

    const refresh = async () => {
      try {
        const { data, error } = await client.schema('public').from('games')
          .select('status').eq('id', gameId).abortSignal(request.signal).maybeSingle();
        if (request.signal.aborted) return;
        if (error) setStatus('coming_soon');
        else if (!data || data.status === 'hidden') setStatus('hidden');
        else setStatus(data.status === 'published' ? 'published' : 'coming_soon');
      } catch {
        if (!request.signal.aborted) setStatus('coming_soon');
      } finally {
        clearTimeout(timer);
      }
    };

    void refresh();
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [gameId]));

  return status;
}
