import { useFonts } from 'expo-font';
import { Link, router, useFocusEffect } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, AppState, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { Brand, dimensions, GameBackground, Setup } from '@/game/board';
import { GameDialog, type DialogName } from '@/game/dialogs';
import { beginClues, beginVote, finish, maxSpies, pool, resolveVote, secondsLeft, start, toggleClock, vote, type Config, type Game } from '@/game/game';
import { Icon } from '@/game/icons';
import { useGameTranslation, type Language } from '@/game/i18n';
import { Round } from '@/game/round';
import { useGameSession } from '@/game/session';
import { useGameSound } from '@/game/sound';
import { Button, ClickSound, gameFonts, styles } from '@/game/ui';
import { catalogTerm, loadWordCatalog, type WordCatalog } from '@/game/word-catalog';
import { bundledWordLists } from '@/game/words';
import { usePlayerCopy } from '@/player/copy';

const covered = { exposed: false, picked: null as number | null };

export function generateMetadata(): Metadata {
  return {
    title: 'Imposter – Shia Edition',
    description: 'Findet heraus, wer den Begriff nicht kennt. Spielt Imposter mit schiitischen Themen, drei Schwierigkeitsstufen und nur einem Handy.',
  };
}

export default function GameScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const { session, setSession } = useGameSession();
  const playerCopy = usePlayerCopy();
  const [catalog, setCatalog] = useState<WordCatalog | null>(null);
  const [dialog, setDialog] = useState<DialogName | null>(null);
  const [card, setCard] = useState(covered);
  const [overviewFocused, setOverviewFocused] = useState(false);
  const [clockNow, setClockNow] = useState(Date.now);
  const resumeOnClose = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const playSound = useGameSound();

  const game = session?.game;
  const isRoundOver = game?.stage === 'end';
  const config = session?.config;
  const { direction, language, rtl, t, webLocale } = useGameTranslation();
  const deadline = game?.stage === 'clues' ? game.until : null;
  const sound = config?.sound ?? true;
  const size = dimensions(width, height, !!game);
  const wordLists = catalog?.lists ?? bundledWordLists;
  const canStart = !!catalog && !!config && pool(config, wordLists).length > 0;

  useFocusEffect(useCallback(() => () => setCard(covered), []));

  useFocusEffect(useCallback(() => {
    const request = new AbortController();
    function updateCatalog(result: WordCatalog) {
      if (!request.signal.aborted) setCatalog(result);
    }
    void loadWordCatalog(request.signal, updateCatalog).then(updateCatalog).catch(() => {
      updateCatalog({ lists: bundledWordLists, translations: new Map() });
    });
    return () => request.abort();
  }, []));

  useEffect(() => {
    function conceal() {
      setCard(previous => previous.exposed ? covered : previous);
    }
    const change = AppState.addEventListener('change', conceal);
    const blur = Platform.OS === 'android' ? AppState.addEventListener('blur', conceal) : null;
    if (Platform.OS === 'web') {
      window.addEventListener('blur', conceal);
      window.addEventListener('pagehide', conceal);
    }
    return () => {
      change.remove();
      blur?.remove();
      if (Platform.OS === 'web') {
        window.removeEventListener('blur', conceal);
        window.removeEventListener('pagehide', conceal);
      }
    };
  }, []);

  useEffect(() => {
    if (deadline === null) return;
    let expired = false;
    function tick() {
      const now = Date.now();
      setClockNow(now);
      if (deadline === null || now < deadline || expired) return;
      expired = true;
      if (sound) playSound(true);
      AccessibilityInfo.announceForAccessibility?.(t('timeUp'));
      setSession(current => current?.game?.until === deadline
        ? { ...current, game: { ...current.game, seconds: 0, until: null } }
        : current);
    }
    const interval = setInterval(tick, 250);
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(interval);
      appState.remove();
    };
  }, [deadline, playSound, setSession, sound, t]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [game?.stage, game?.revealIndex, game?.voteIndex, card.exposed]);

  function open(next: DialogName) {
    setCard(previous => previous.exposed ? covered : previous);
    resumeOnClose.current = !!(game?.stage === 'clues' && game.until !== null && (next === 'menu' || next === 'rules'));
    if (resumeOnClose.current && session && game) {
      setSession({ ...session, game: toggleClock(game) });
    }
    setDialog(next);
  }

  function close() {
    setDialog(null);
    if (resumeOnClose.current && session && game?.stage === 'clues' && game.until === null) {
      setClockNow(Date.now());
      setSession({ ...session, game: toggleClock(game) });
    }
    resumeOnClose.current = false;
  }

  function updateConfig(values: Partial<Config>, nextLanguage: Language = language) {
    if (!session) return;
    setSession({ ...session, language: nextLanguage, config: { ...session.config, ...values } });
    setDialog(null);
  }

  function changeCount(field: 'players' | 'imposters', direction: number) {
    if (!config) return;
    const players = field === 'players' ? Math.min(16, Math.max(3, config.players + direction)) : config.players;
    const imposters = Math.max(1, Math.min(maxSpies(players), config.imposters + (field === 'imposters' ? direction : 0)));
    updateConfig({ players, imposters });
    const adjusted = field === 'players' && config.imposters !== imposters;
    AccessibilityInfo.announceForAccessibility?.(t(adjusted ? 'adjustedCounts' : 'counts', { players, imposters }));
  }

  function deal(names: string[]) {
    if (!session) return;
    if (!canStart) {
      setDialog(null);
      if (catalog) AccessibilityInfo.announceForAccessibility?.(t('noGameWords'));
      return;
    }
    const used = session.used.slice();
    const displayNames = Array.from({ length: session.config.players }, (_, id) =>
      names[id]?.trim() || t('playerName', { number: id + 1 }));
    const round = start(session.config, displayNames, used, undefined, wordLists);
    const next = { ...round, ...catalogTerm(catalog, round.word, round.category, language) };
    setCard(covered);
    setDialog(null);
    setSession({ ...session, names, used, game: next });
  }

  function changeRound(next: Game | null) {
    if (!session) return;
    setCard(covered);
    setSession(current => current === session ? { ...session, game: next } : current);
  }

  function endRound(winner: 'stop' | 'spies-manual' | null) {
    setDialog(null);
    resumeOnClose.current = false;
    changeRound(winner && game ? finish(game, winner) : null);
  }

  function toggleSound() {
    if (!config) return;
    const enabled = !config.sound;
    updateConfig({ sound: enabled });
    if (enabled) playSound();
    AccessibilityInfo.announceForAccessibility?.(t(enabled ? 'soundOn' : 'soundOff'));
  }

  const ready = !!session && !!config && (Platform.OS === 'web' || fontsLoaded || !!fontError);
  const top = Math.max(size.toolTop, insets.top);
  const horizontal = Math.max(size.toolInset, insets.left, insets.right);
  const toolHeight = Math.max(44, size.toolHeight);
  const coverAction = game?.stage === 'deal' && card.exposed && config ? (
    <Button label={t('coverCard')} icon="lock" onPress={() => {
      const next = { ...game, revealIndex: game.revealIndex + 1 };
      changeRound(next.revealIndex >= config.players ? beginClues(next, config) : next);
    }} />
  ) : null;
  const footer = size.short ? coverAction : null;
  return (
    <ClickSound.Provider value={strong => { if (sound) playSound(strong); }}>
      <View {...webLocale} style={[local.screen, { direction }]}>
        <StatusBar style="light" />
        <GameBackground width={width} height={height} />
        <View pointerEvents="box-none" style={[local.toolbar, { top, left: horizontal, right: horizontal }]}>
          <Link href="/" dismissTo asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={t('allGames')}
              onFocus={() => setOverviewFocused(true)}
              onBlur={() => setOverviewFocused(false)}
              style={StyleSheet.flatten([
                styles.tool, local.overview, { minHeight: toolHeight },
                overviewFocused && styles.focus,
              ])}>
              <View style={!rtl && local.backArrow}>
                <Icon name="chevron" size={15} color={palette.primary} />
              </View>
              <Text style={local.overviewLabel}>{t('allGames')}</Text>
            </Pressable>
          </Link>
          {ready && (
            <View style={local.tools}>
              <Button variant="tool" label={t('rules')} icon="book" iconSize={20} iconOnly={width <= 520}
                style={[width > 520 && local.rules, { height: toolHeight, minWidth: toolHeight }]} onPress={() => open('rules')} />
              <Button variant="tool" label={t(sound ? 'turnSoundOff' : 'turnSoundOn')} icon={sound ? 'speaker' : 'mute'}
                style={{ height: toolHeight, minWidth: toolHeight }} iconOnly silent onPress={toggleSound} />
              <Button variant="tool" label={t(isRoundOver ? 'home' : game ? 'menu' : 'settings')}
                icon={isRoundOver ? 'close' : game ? 'menu' : 'gear'}
                style={{ height: toolHeight, minWidth: toolHeight }} iconOnly
                onPress={() => isRoundOver ? endRound(null) : open(game ? 'menu' : 'settings')} />
            </View>
          )}
        </View>
        {ready && (
          <>
            <ScrollView ref={scroll} style={local.scroll} showsVerticalScrollIndicator={false}
              contentContainerStyle={[local.content, {
                paddingTop: size.top + insets.top, paddingBottom: footer ? 12 : Math.max(size.bottom, insets.bottom),
              }]}>
              <Brand width={size.brand} marginBottom={size.brandGap} />
              <View style={{ width: size.surface }}>
                {game ? (
                  <Round
                    game={game} config={config} size={size} exposed={card.exposed} picked={card.picked}
                    seconds={Math.min(game.seconds, secondsLeft(game, clockNow))}
                    coverAction={size.short ? null : coverAction}
                    onReveal={() => setCard({ exposed: true, picked: null })}
                    onClock={() => {
                      const now = Date.now();
                      setClockNow(now);
                      changeRound(toggleClock(game, now));
                    }}
                    onBeginVote={() => changeRound(beginVote(game, config))}
                    onPick={picked => setCard(current => ({ ...current, picked }))}
                    onConfirmVote={() => {
                      if (card.picked === null) return;
                      changeRound(game.stage === 'ballot' ? vote(game, config, card.picked) : resolveVote(game, config, card.picked));
                    }}
                    onTie={() => changeRound(resolveVote(game, config, null))}
                    onNextClues={() => changeRound(beginClues(game, config))}
                    onGuess={correct => changeRound(finish(game, correct ? 'spies' : 'group'))}
                    onAgain={canStart ? () => deal(session.names) : undefined}
                    onQuit={() => endRound(null)}
                  />
                ) : (
                  <>
                    <Button variant="secondary" style={local.onlineButton} label={playerCopy.online}
                      icon="users" onPress={() => router.push('/games/imposter-online')} />
                    <Setup config={config} size={size} changeCount={changeCount} open={open}
                      canStart={canStart} empty={!!catalog && !canStart} />
                  </>
                )}
              </View>
            </ScrollView>
            {footer && (
              <View style={[local.coverFooter, { width: size.surface, paddingBottom: Math.max(12, insets.bottom) }]}>
                {footer}
              </View>
            )}
            {dialog && (
              <GameDialog dialog={dialog} config={config} names={session.names} wordLists={wordLists} onClose={close}
                onSave={updateConfig} onDeal={deal} onResolve={() => endRound('stop')}
                onDeclareImposterWin={game && !isRoundOver && game.stage !== 'deal' ? () => endRound('spies-manual') : undefined}
                onQuit={() => endRound(null)} />
            )}
          </>
        )}
      </View>
    </ClickSound.Provider>
  );
}

const local = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  coverFooter: { alignSelf: 'center', paddingTop: 8 },
  toolbar: { position: 'absolute', zIndex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  overview: { height: 'auto', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, gap: 5, flexShrink: 1 },
  overviewLabel: { color: palette.primary, fontSize: 15, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  backArrow: { transform: [{ scaleX: -1 }] },
  rules: { paddingHorizontal: 15 },
  onlineButton: { marginBottom: 10 },
  tools: { flexDirection: 'row', gap: 8 },
});
