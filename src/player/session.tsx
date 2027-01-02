import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';

import { getPlayerClient, playerBackendConfigured } from './client';

const guestKey = 'bufib:guest-mode';
const PlayerContext = createContext<{
  ready: boolean;
  guest: boolean;
  account: User | null;
  displayName: string | null;
  profileReady: boolean;
  chooseGuest: () => void;
  signOut: () => Promise<void>;
} | null>(null);

export function PlayerSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!playerBackendConfigured);
  const [preferenceReady, setPreferenceReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const [profile, setProfile] = useState<{ id: string; name: string | null } | null>(null);
  const account = user && !user.is_anonymous ? user : null;
  const accountId = account?.id;

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(guestKey).then(value => {
      if (active) setGuest(value === 'yes');
    }).catch(() => undefined).finally(() => {
      if (active) setPreferenceReady(true);
    });
    const instance = getPlayerClient();
    if (!instance) return () => { active = false; };

    const { data: { subscription } } = instance.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUser(session?.user ?? null);
        setAuthReady(true);
      }
    });
    const refresh = (foreground: boolean) => {
      if (foreground) void instance.auth.startAutoRefresh();
      else void instance.auth.stopAutoRefresh();
    };
    const listener = Platform.OS === 'web' ? null : AppState.addEventListener('change', state => refresh(state === 'active'));
    if (listener) refresh(AppState.currentState !== 'background');
    return () => {
      active = false;
      subscription.unsubscribe();
      listener?.remove();
      if (listener) refresh(false);
    };
  }, []);

  useEffect(() => {
    if (!accountId) return;
    const controller = new AbortController();
    const request = getPlayerClient()?.rpc('game_player_profile').abortSignal(controller.signal);
    if (request) void Promise.resolve(request).then(({ data, error }) => {
      if (!controller.signal.aborted) setProfile({ id: accountId, name: !error && typeof data === 'string' ? data : null });
    }).catch(() => {
      if (!controller.signal.aborted) setProfile({ id: accountId, name: null });
    });
    return () => controller.abort();
  }, [accountId]);

  const chooseGuest = useCallback(() => {
    setGuest(true);
    void AsyncStorage.setItem(guestKey, 'yes').catch(() => undefined);
  }, []);

  const signOut = useCallback(async () => {
    const client = getPlayerClient();
    const result = await client?.auth.signOut({ scope: 'local' });
    if (result?.error) throw result.error;
    setProfile(null);
    setGuest(false);
    await AsyncStorage.removeItem(guestKey).catch(() => undefined);
  }, []);

  return (
    <PlayerContext.Provider value={{
      ready: authReady && preferenceReady, account, guest: !account && (!!user?.is_anonymous || guest),
      displayName: profile?.id === accountId ? profile?.name ?? null : null, chooseGuest, signOut,
      profileReady: !!accountId && profile?.id === accountId,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayerSession() {
  const context = useContext(PlayerContext);
  if (!context) throw new Error('PlayerSessionProvider is missing');
  return context;
}
