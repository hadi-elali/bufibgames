import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { Button } from '@/game/ui';
import { loadLeaderboard, playerBackendConfigured, type LeaderboardEntry } from '@/player/client';
import { usePlayerCopy } from '@/player/copy';
import { usePlayerSession } from '@/player/session';
import { PlayerNotice, PlayerPage, ui } from '@/player/ui';

export default function LeaderboardRoute() {
  const copy = usePlayerCopy();
  const { language } = useGameTranslation();
  const { account, ready, profileReady } = usePlayerSession();
  const accountId = account?.id;
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [own, setOwn] = useState<LeaderboardEntry | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(true);
  const request = useRef<AbortController | null>(null);
  const number = new Intl.NumberFormat(language);

  const load = useCallback(async (offset: number) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(false);
    setPending(true);
    try {
      const result = await loadLeaderboard(offset, controller.signal);
      if (controller.signal.aborted) return;
      setRows(previous => offset ? [...previous, ...result.rows] : result.rows);
      setOwn(result.own);
      setMore(result.more);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setPending(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    if (ready && playerBackendConfigured && (!accountId || profileReady)) void load(0);
    return () => request.current?.abort();
  }, [accountId, profileReady, load, ready]));

  function row(entry: LeaderboardEntry, key: number) {
    return (
      <View key={key} style={[styles.row, entry.own && styles.own]}>
        <Text style={[ui.label, styles.rank]}>{number.format(entry.rank)}</Text>
        <Text style={[ui.label, styles.name]}>{entry.display_name}</Text>
        <Text style={[ui.label, styles.points]}>{number.format(entry.points)}</Text>
      </View>
    );
  }

  return (
    <PlayerPage title={copy.leaderboard}>
      {!playerBackendConfigured ? <PlayerNotice>{copy.setup}</PlayerNotice> : (
        <>
          {account && own && (
            <View style={styles.ownPanel}>
              <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{copy.ownRank}</Text>
              <Text style={ui.label}>{own.display_name} · {copy.rank} {number.format(own.rank)} · {copy.points} {number.format(own.points)}</Text>
            </View>
          )}
          {rows.length > 0 && (
            <View>
              <View style={[styles.row, styles.tableHeader]}>
                <Text style={[ui.label, styles.rank]}>{copy.rank}</Text>
                <Text style={[ui.label, styles.name]}>{copy.displayName}</Text>
                <Text style={[ui.label, styles.points]}>{copy.points}</Text>
              </View>
              {rows.map(row)}
            </View>
          )}
          {pending && <PlayerNotice>{copy.loading}</PlayerNotice>}
          {!pending && !error && rows.length === 0 && <PlayerNotice>{copy.empty}</PlayerNotice>}
          {error && <PlayerNotice>{copy.network}</PlayerNotice>}
          {error && <Button variant="secondary" label={copy.retry} onPress={() => { void load(0); }} />}
          {!error && more && <Button variant="secondary" label={copy.more} disabled={pending}
            onPress={() => { void load(rows.length); }} />}
        </>
      )}
    </PlayerPage>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border,
  },
  tableHeader: { backgroundColor: palette.canvas },
  rank: { flexBasis: '23%' },
  name: { flex: 1 },
  points: { flexBasis: '31%', textAlign: 'center' },
  own: { backgroundColor: palette.mint },
  ownPanel: { gap: 6, backgroundColor: palette.mint, padding: 12, borderRadius: 12 },
});
