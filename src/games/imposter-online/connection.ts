import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { getPlayerClient, onlinePlayer } from '@/player/client';

type Stage = 'lobby' | 'clues' | 'vote' | 'tied' | 'out' | 'guess' | 'finished' | 'aborted';
type Player = { seat: number; name: string; alive: boolean; spy: boolean | null };
export type Match = {
  id: string; code: string; host: boolean; stage: Stage; version: number; round: number;
  seat: number; alive: boolean; spy: boolean | null; word: string | null; theme: string | null;
  starter: number | null; out: number | null; voted: boolean; rankPoints: number;
  players: Player[]; winner: 'group' | 'spies' | null;
};

type ErrorCode = 'auth' | 'invalid' | 'players' | 'room' | 'full' | 'rate' | 'name' | 'catalog' | 'vote' | 'network' | 'setup';
type Response = { state?: Match; error?: ErrorCode };
type Action = 'create' | 'join' | 'resume' | 'state' | 'start' | 'begin_vote' | 'vote' | 'next_clues' | 'guess' | 'abort';
type Params = { p_name?: string; p_value?: string; p_spies?: number; p_last_chance?: boolean };

export function useOnlineImposter() {
  const [match, setMatch] = useState<Match | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [pending, setPending] = useState(false);
  const current = useRef<Match | null>(null);
  const request = useRef<AbortController | null>(null);
  const command = useRef(false);

  const send = useCallback(async (action: Action, params: Params = {}) => {
    const poll = action === 'state';
    if (command.current || (poll && request.current)) return;
    if (!poll) {
      request.current?.abort();
      command.current = true;
      setPending(true);
      setError(null);
    }
    const controller = new AbortController();
    request.current = controller;
    let timedOut = false;
    const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 8000);
    const previous = current.current;
    try {
      const instance = action === 'create' || action === 'join' ? await onlinePlayer() : getPlayerClient();
      if (controller.signal.aborted) {
        if (timedOut && request.current === controller) setError('network');
        return;
      }
      if (!instance) { setError('setup'); return; }
      if (action === 'resume' && !(await instance.auth.getSession()).data.session) {
        if (!controller.signal.aborted) setError('room');
        return;
      }
      const { data, error: failure } = await instance.rpc('ranked_imposter', {
        p_action: action, p_room: previous?.id, p_version: previous?.version, ...params,
      }).abortSignal(controller.signal);
      if (request.current !== controller || (controller.signal.aborted && !timedOut)) return;
      if (failure) { setError(failure.code === 'PGRST202' ? 'setup' : 'network'); return; }
      const result = data as Response;
      if (result.state) {
        current.current = result.state;
        setMatch(result.state);
        if (!poll) setError(null);
        else setError(value => value === 'network' ? null : value);
      } else {
        setError(result.error ?? 'network');
        if (result.error === 'room' && poll) {
          current.current = null;
          setMatch(null);
        }
      }
    } catch {
      if (request.current === controller && (!controller.signal.aborted || timedOut)) setError('network');
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        if (!poll) {
          command.current = false;
          setPending(false);
        }
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    function refresh() {
      const active = current.current;
      if (active && !['finished', 'aborted'].includes(active.stage)) void send('state');
    }
    const timer = setInterval(() => {
      if (AppState.currentState !== 'background') refresh();
    }, 1400);
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
    });
    refresh();
    return () => {
      clearInterval(timer);
      listener.remove();
      request.current?.abort();
      request.current = null;
      command.current = false;
      setPending(false);
    };
  }, [send]));

  function reset() {
    request.current?.abort();
    request.current = null;
    command.current = false;
    current.current = null;
    setMatch(null);
    setError(null);
    setPending(false);
  }

  return { match, send, error, pending, reset };
}
