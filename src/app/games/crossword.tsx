import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { levelLabels, useGameTranslation, type Language } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, bold, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { useCrosswordPuzzles } from '@/games/crossword/catalog';
import { CrosswordGame } from '@/games/crossword/game';
import type { CrosswordPuzzle } from '@/games/crossword/round';
import { canPlayGame, useGameStatus } from '@/games/status';

export function generateMetadata(): Metadata {
  return {
    title: 'Kreuzworträtsel – Shia Edition',
    description: 'Löse Hinweise zum schiitischen Islam und trage die passenden Begriffe ins Gitter ein.',
  };
}

export default function CrosswordScreen() {
  const { direction, language, rtl, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const [showRules, setShowRules] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const [started, setStarted] = useState<{ language: Language; puzzle: CrosswordPuzzle } | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const status = useGameStatus('crossword');
  const playable = canPlayGame(status);
  const puzzles = useCrosswordPuzzles(session ? status : 'loading', language);
  const selected = puzzles?.find(puzzle => puzzle.id === selectedId) ?? puzzles?.[0];
  const active = started?.language === language ? started.puzzle : null;
  const sound = session?.config.sound ?? true;
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);

  function toggleSound() {
    setSession(current => current && { ...current, config: { ...current.config, sound: !current.config.sound } });
  }

  let boardContent = (
    <Text aria-live="polite" accessibilityLiveRegion="polite" style={[gameStyles.paragraph, gameStyles.centered]}>
      {status === 'loading' || playable ? t('crosswordLoading') : t('gameUnavailable')}
    </Text>
  );

  if (playable && session && (fontsLoaded || fontError)) {
    if (active) {
      boardContent = (
        <CrosswordGame key={active.id} puzzle={active} canChange={(puzzles?.length ?? 0) > 1}
          keyboardEnabled={!showRules} onChange={() => {
            setStarted(null);
            scroll.current?.scrollTo({ y: 0, animated: false });
          }} />
      );
    } else {
      boardContent = (
        <>
          <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{t('crosswordChoose')}</Text>
          {puzzles?.map(puzzle => {
            const level = t(levelLabels[puzzle.difficulty]);
            return (
              <Button key={puzzle.id} variant="secondary" style={styles.puzzleChoice} label={`${puzzle.title}. ${level}`}
                selected={puzzle.id === selected?.id} onPress={() => setSelectedId(puzzle.id)}>
                <Text style={[styles.puzzleName, rtl && styles.rtlText]}>{puzzle.title}</Text>
                <Text style={styles.level}>{level}</Text>
              </Button>
            );
          })}
          <Button variant="start" label={t(selected ? 'start' : 'crosswordLoading')} icon="play"
            disabled={!selected} onPress={() => {
              if (!selected) return;
              setStarted({ language, puzzle: selected });
              scroll.current?.scrollTo({ y: 0, animated: false });
            }} />
        </>
      );
    }
  }

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <LinearGradient colors={[palette.primaryDark, palette.ink]} style={StyleSheet.absoluteFill} />
        <ScrollView ref={scroll} accessibilityElementsHidden={showRules} aria-hidden={showRules}
          importantForAccessibility={showRules ? 'no-hide-descendants' : 'auto'}
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 16, paddingRight: insets.right + 16,
          }]}>
          <View style={styles.content}>
            <View style={styles.toolbar}>
              <Button label={t('allGames')} variant="tool" style={styles.toolText} onPress={() => router.dismissTo('/')} />
              {playable && (
                <View style={styles.tools}>
                  <Button label={t('rules')} icon="book" iconSize={17} variant="tool" style={styles.toolText}
                    onPress={() => setShowRules(true)} />
                  <Button label={t(sound ? 'turnSoundOff' : 'turnSoundOn')} icon={sound ? 'speaker' : 'mute'}
                    iconOnly variant="tool" disabled={!session} onPress={toggleSound} />
                </View>
              )}
            </View>
            <View style={styles.brand}>
              <View style={styles.mark} aria-hidden importantForAccessibility="no-hide-descendants">
                <Text style={styles.symbol}>▦</Text>
              </View>
              <Text accessibilityRole="header" aria-level={1} style={[gameStyles.heading, styles.title, rtl && styles.rtlText]}>
                {t('crossword')}
              </Text>
            </View>
            <Board style={styles.board} border={2}>{boardContent}</Board>
          </View>
        </ScrollView>
        {showRules && (
          <Sheet title={t('rules')} onClose={() => setShowRules(false)}
            footer={<Button label={t('understood')} icon="check" onPress={() => setShowRules(false)} />}>
            <View style={styles.rules}>
              <Text style={[gameStyles.paragraph, rtl && styles.rtlText]}>{t('crosswordRules')}</Text>
              <Text style={[gameStyles.paragraph, rtl && styles.rtlText]}>{t('crosswordRulesCheck')}</Text>
            </View>
          </Sheet>
        )}
      </View>
    </ClickSound.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.primaryDark },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 540, gap: 16 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tools: { flexDirection: 'row', gap: 8 },
  toolText: { gap: 6, paddingHorizontal: 11 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 5 },
  mark: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.gold, borderRadius: 14 },
  symbol: { color: palette.ink, fontSize: 33, lineHeight: 40, fontWeight: '700' },
  title: { color: palette.white, fontSize: 29, lineHeight: 36, flexShrink: 1, textAlign: 'left' },
  rtlText: { textAlign: 'right' },
  board: { gap: 12, padding: 12 },
  puzzleChoice: { justifyContent: 'space-between', paddingHorizontal: 12 },
  puzzleName: { flexShrink: 1, color: palette.ink, fontFamily: bold, fontSize: 16, textAlign: 'left' },
  level: {
    color: palette.ink, backgroundColor: palette.gold, borderRadius: 12,
    fontFamily: bold, fontSize: 13, paddingHorizontal: 8, paddingVertical: 4,
  },
  rules: { gap: 12 },
});
