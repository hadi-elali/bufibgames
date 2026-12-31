import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { AppState, Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { erklaersLogo } from '@/games/catalog';
import { ErklaersGame } from '@/games/erklaers/game';
import { createMatch, expireTurn, maxRounds, minRounds, nextTurn, playCard, startTurn, type Match, type TeamNames } from '@/games/erklaers/round';
import { ErklaersSettings, ErklaersSetup, type ErklaersOptions } from '@/games/erklaers/settings';

const defaultSeconds = 60;
const defaultRounds = 3;

export function generateMetadata(): Metadata {
  return { title: 'Erklär’s! – Shia Edition', description: 'Erklärt und erratet Begriffe zum schiitischen Islam in zwei Teams.' };
}

export default function ErklaersScreen() {
  const { direction, language, rtl, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const [dialog, setDialog] = useState<'rules' | 'settings' | null>(null);
  const [names, setNames] = useState<TeamNames>(['', '']);
  const [match, setMatch] = useState<Match | null>(null);
  const [remaining, setRemaining] = useState(0);
  const activeMatch = useRef<Match | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const ready = !!session && (fontsLoaded || !!fontError);
  const seconds = session?.erklaersSeconds ?? defaultSeconds;
  const rounds = session?.erklaersRounds ?? defaultRounds;
  const sound = session?.config.sound ?? true;
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);
  const phase = match?.stage.phase;
  const deadline = match?.stage.phase === 'playing' ? match.stage.deadline : undefined;
  const playing = phase === 'playing';
  const closeDialog = () => setDialog(null);

  const showMatch = useCallback((next: Match | null) => {
    activeMatch.current = next;
    setMatch(next);
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [phase]);

  useEffect(() => {
    if (deadline === undefined) return;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timer);
      const current = activeMatch.current;
      if (current?.stage.phase !== 'playing' || current.stage.deadline !== deadline) return;
      const now = Date.now();
      const milliseconds = current.stage.deadline - now;
      if (milliseconds <= 0) {
        showMatch(expireTurn(current, now));
        return;
      }
      setRemaining(Math.ceil(milliseconds / 1000));
      timer = setTimeout(tick, milliseconds % 1000 || 1000);
    }
    tick();
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') tick(); });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, [deadline, showMatch]);

  function startMatch() {
    if (!ready || activeMatch.current || dialog) return;
    Keyboard.dismiss();
    showMatch(createMatch(names, seconds, rounds, Date.now()));
  }

  function changeTurn(transition: (current: Match, now: number) => Match, guessed?: boolean) {
    // A queued press still belongs to the card or screen the player originally tapped.
    if (!match || activeMatch.current !== match || dialog) return;
    const next = transition(match, Date.now());
    if (next === match) return;
    if (next.stage.phase === 'playing') {
      if (match.stage.phase !== 'playing') setRemaining(next.seconds);
      if (guessed !== undefined) click(guessed);
    }
    showMatch(next);
  }

  function saveSettings(options: ErklaersOptions) {
    setSession(current => current && ({
      ...current, language: options.language, config: { ...current.config, sound: options.sound },
    }));
    closeDialog();
  }

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="dark" />
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" accessibilityElementsHidden={dialog !== null}
          aria-hidden={dialog !== null} importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 16, paddingRight: insets.right + 16,
          }]}>
          <View style={styles.content}>
            <View style={styles.toolbar}>
              <Button label={t('allGames')} variant="tool" style={styles.toolText} onPress={() => router.dismissTo('/')} />
              <View style={styles.tools}>
                <Button label={t('rules')} icon="book" iconSize={17} variant="tool" style={styles.toolText}
                  disabled={playing} onPress={() => setDialog('rules')} />
                <Button label={t('settings')} icon="gear" iconOnly variant="tool"
                  disabled={!ready || playing} onPress={() => setDialog('settings')} />
              </View>
            </View>
            <View style={styles.brand}>
              {!match && <Image source={erklaersLogo} contentFit="contain" loading="eager" style={styles.logo} aria-hidden accessible={false} />}
              <Text accessibilityRole="header" aria-level={1} style={[gameStyles.heading, !match && styles.title]}>{t('erklaers')}</Text>
            </View>
            <Board style={styles.board} border={2}>
              {!ready ? (
                <Text accessibilityLiveRegion="polite" aria-live="polite" style={[gameStyles.paragraph, gameStyles.centered]}>
                  {t('erklaersLoading')}
                </Text>
              ) : match ? (
                <ErklaersGame match={match} remaining={remaining} onStart={() => changeTurn(startTurn)}
                  onCard={guessed => changeTurn((current, now) => playCard(current, guessed, now), guessed)}
                  onContinue={() => changeTurn(nextTurn)} onNewGame={() => showMatch(null)} />
              ) : (
                <>
                  <Text style={[gameStyles.paragraph, gameStyles.centered]}>{t('erklaersDescription')}</Text>
                  <ErklaersSetup names={names} seconds={seconds} rounds={rounds}
                    onName={(team, name) => setNames(current => team === 0 ? [name, current[1]] : [current[0], name])}
                    onTime={value => setSession(current => current && ({ ...current, erklaersSeconds: value }))}
                    onRounds={step => setSession(current => current && ({
                      ...current, erklaersRounds: Math.min(maxRounds, Math.max(minRounds, (current.erklaersRounds ?? defaultRounds) + step)),
                    }))} />
                  <Button label={t('start')} icon="play" variant="start" onPress={startMatch} />
                </>
              )}
            </Board>
          </View>
        </ScrollView>
        {dialog === 'rules' && (
          <Sheet title={t('rules')} onClose={closeDialog}
            footer={<Button label={t('understood')} icon="check" onPress={closeDialog} />}>
            <View style={styles.rules}>
              {(['erklaersRulesTurns', 'erklaersRulesCards', 'erklaersRulesScore'] as const).map(rule => (
                <Text key={rule} style={[gameStyles.paragraph, { textAlign: rtl ? 'right' : 'left' }]}>{t(rule)}</Text>
              ))}
            </View>
          </Sheet>
        )}
        {dialog === 'settings' && <ErklaersSettings initial={{ language, sound }} onClose={closeDialog} onSave={saveSettings} />}
      </View>
    </ClickSound.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.canvas },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 520, gap: 14 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toolText: { gap: 6, paddingHorizontal: 10 },
  brand: { alignItems: 'center', gap: 8 },
  logo: { width: '100%', maxWidth: 430, aspectRatio: 3 },
  title: { fontSize: 30, lineHeight: 36 },
  board: { gap: 14, padding: 14 },
  rules: { gap: 12 },
});
