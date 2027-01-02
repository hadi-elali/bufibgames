import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;
export const playerBackendConfigured = !!(url && key);

let client: SupabaseClient | undefined;
export function getPlayerClient() {
  if (!url || !key) return undefined;
  client ??= createClient(url, key, {
    auth: {
      ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
      // Keep using the stored identity of people who previously played the quiz.
      storageKey: `bufib-shia-quiz:${new URL(url).origin}`,
      autoRefreshToken: Platform.OS === 'web',
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  return client;
}

let guestSignIn: ReturnType<SupabaseClient['auth']['signInAnonymously']> | undefined;
export async function onlinePlayer() {
  const instance = getPlayerClient();
  if (!instance) return undefined;
  const { data: { session }, error } = await instance.auth.getSession();
  if (error) throw error;
  if (!session) {
    guestSignIn ??= instance.auth.signInAnonymously().finally(() => { guestSignIn = undefined; });
    const { error: signInError } = await guestSignIn;
    if (signInError) throw signInError;
  }
  return instance;
}

export type LeaderboardEntry = { rank: number; display_name: string; points: number; own: boolean };
export type LeaderboardPage = { rows: LeaderboardEntry[]; own: LeaderboardEntry | null; more: boolean };

export async function loadLeaderboard(offset: number, signal: AbortSignal) {
  const instance = getPlayerClient();
  if (!instance) throw new Error('setup');
  const { data, error } = await instance.rpc('game_leaderboard', { p_offset: offset }).abortSignal(signal);
  if (error) throw error;
  return data as LeaderboardPage;
}
