import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { getPlayerClient, onlinePlayer, playerBackendConfigured } from '@/player/client';

import type { QuizError } from './copy';
import type { Avatar, Duel, RecapCard } from './types';

export const quizConfigured = playerBackendConfigured;

type Command = 'choose' | 'open' | 'seen' | 'answer' | 'next' | 'ready' | 'recap' | 'rematch' | 'leave';
type Action = Command | 'create' | 'join' | 'resume' | 'state';
type Params = { p_room?: string; p_duel?: number; p_version?: number; p_value?: string; p_name?: string; p_avatar?: Avatar };
type Result = { error?: QuizError | null; state?: Duel; serverNow?: string };
type ClockedDuel = { state: Duel; deadline: number | null };
type Form = { action: 'create' | 'join'; value: string; name: string; avatar: Avatar };

async function request(action: Action, params: Params = {}) {
  const instance = getPlayerClient();
  if (!instance) return { error: 'setup' } satisfies Result;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const { data, error, status } = await instance.rpc('shia_quiz_play', { p_action: action, ...params })
      .abortSignal(controller.signal);
    if (error || !data) return { error: status === 401 ? 'auth' : 'network' } satisfies Result;
    return data as Result;
  } finally {
    clearTimeout(timeout);
  }
}

export function useDuel(enabled: boolean) {
  const [duel, setDuel] = useState<ClockedDuel | null>(null);
  const [recap, setRecap] = useState<{ duel: number; cards: RecapCard[] } | null>(null);
  const [canResume, setCanResume] = useState(false);
  const [err, setErr] = useState<QuizError | null>(null);
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const polling = useRef(false);
  const commandSequence = useRef(0);
  const current = useRef<ClockedDuel | null>(null);
  const generation = useRef(0);

  const sync = useCallback(async (action: Action, params: Params = {}) => {
    const isPoll = action === 'state';
    if (busy.current || (isPoll && polling.current)) return;
    if (isPoll) polling.current = true;
    else {
      busy.current = true;
      commandSequence.current += 1;
    }
    const sequence = commandSequence.current;
    const run = generation.current;
    const visibleAction = !isPoll;
    if (visibleAction) { setPending(true); setErr(null); }
    try {
      if (action === 'create' || action === 'join') {
        try {
          if (!await onlinePlayer()) { setErr('setup'); return; }
        } catch {
          if (run === generation.current) setErr('auth');
          return;
        }
        if (run === generation.current) setCanResume(true);
      }
      const started = performance.now();
      const result = await request(action, params);
      if (run !== generation.current || sequence !== commandSequence.current) return;
      const { state, serverNow, error } = result;
      if (error === 'network' && current.current) setOffline(true);
      else {
        setOffline(false);
        if (error) setErr(error);
        else if (action === 'state' && !state) setErr('network');
      }
      if (!state && error === 'room' && current.current) {
        current.current = null;
        setDuel(null);
        setRecap(null);
      }
      if (state && serverNow) {
        const now = performance.now();
        const deadline = state.stage === 'round' && state.phase === 'question'
          ? now + Date.parse(state.card.deadline) - Date.parse(serverNow) - (now - started) / 2
          : null;
        const next = { state, deadline };
        if (current.current?.state.room !== state.room || current.current.state.duel !== state.duel) {
          setRecap(null);
        }
        if (state.recap) setRecap({ duel: state.duel, cards: state.recap });
        current.current = next;
        setDuel(next);
      }
    } catch {
      if (run === generation.current && sequence === commandSequence.current) {
        if (current.current) setOffline(true);
        else setErr('network');
      }
    } finally {
      if (isPoll) polling.current = false;
      else busy.current = false;
      if (run === generation.current && visibleAction) setPending(false);
    }
  }, []);

  useEffect(() => {
    const instance = enabled ? getPlayerClient() : undefined;
    if (!instance) return;
    let active = true;
    void instance.auth.getSession().then(({ data }) => {
      if (active) setCanResume(!!data.session);
    }).catch(() => undefined);

    const listener = AppState.addEventListener('change', state => {
      if (state === 'active' && current.current) void sync('state', { p_room: current.current.state.room });
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'background' || !current.current) return;
      void sync('state', { p_room: current.current.state.room });
    }, 1400);
    return () => {
      active = false;
      generation.current += 1;
      listener.remove();
      clearInterval(timer);
    };
  }, [enabled, sync]);

  const leave = () => {
    generation.current += 1;
    current.current = null;
    setDuel(null);
    setRecap(null);
    setPending(false);
    setErr(null);
    setOffline(false);
  };

  const clearError = () => setErr(null);
  const enter = (form: Form) => sync(form.action, { p_name: form.name, p_avatar: form.avatar, p_value: form.value });
  const send = useCallback((action: Command, value?: string) => {
    const active = current.current?.state;
    if (!active) return;
    return sync(action, { p_room: active.room, p_duel: active.duel, p_version: active.version, p_value: value });
  }, [sync]);
  return { duel, recap, canResume, err, offline, pending, enter, send, leave, clearError, resume: () => sync('resume') };
}
