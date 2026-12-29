import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { levelLabels, useGameTranslation, type Language } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, bold, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { crosswordLogo } from '@/games/catalog';
import { useCrosswordPuzzles } from '@/games/crossword/catalog';
import { CrosswordGame } from '@/games/crossword/game';
import { allCrosswordLevels, type CrosswordPuzzle } from '@/games/crossword/round';
import { CrosswordSettings } from '@/games/crossword/settings';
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
  const [dialog, setDialog] = useState<'rules' | 'settings' | null>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const [started, setStarted] = useState<{ language: Language; puzzle: CrosswordPuzzle } | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width <= 520;
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const status = useGameStatus('crossword');
  const playable = canPlayGame(status);
  const puzzles = useCrosswordPuzzles(session ? status : 'loading', language);
  const level = session?.crosswordLevel ?? allCrosswordLevels;
  const choices = level === allCrosswordLevels ? puzzles : puzzles?.filter(puzzle => puzzle.difficulty === level);
  const selected = choices?.find(puzzle => puzzle.id === selectedId) ?? choices?.[0];
  const active = started?.language === language ? started.puzzle : null;
  const sound = session?.config.sound ?? true;
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);

  function choosePuzzle() {
    setStarted(null);
    scroll.current?.scrollTo({ y: 0, animated: false });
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
          keyboardEnabled={!dialog} onChange={choosePuzzle} />
      );
    } else {
      boardContent = (
        <>
          <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{t('crosswordChoose')}</Text>
          {choices?.map(puzzle => {
            const label = t(levelLabels[puzzle.difficulty]);
            return (
              <Button key={puzzle.id} variant="secondary" style={styles.puzzleChoice} label={`${puzzle.title}. ${label}`}
                selected={puzzle.id === selected?.id} onPress={() => setSelectedId(puzzle.id)}>
                <Text style={[styles.puzzleName, rtl && styles.rtlText]}>{puzzle.title}</Text>
                <Text style={styles.level}>{label}</Text>
              </Button>
            );
          })}
          {selected ? (
            <Button variant="start" label={t('start')} icon="play" onPress={() => {
              setStarted({ language, puzzle: selected });
              scroll.current?.scrollTo({ y: 0, animated: false });
            }} />
          ) : (
            <Text aria-live="polite" accessibilityLiveRegion="polite" style={gameStyles.paragraph}>
              {t(choices ? 'crosswordNoPuzzles' : 'crosswordLoading')}
            </Text>
          )}
        </>
      );
    }
  }

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <LinearGradient colors={[palette.primaryDark, palette.ink]} style={StyleSheet.absoluteFill} />
        <ScrollView ref={scroll} accessibilityElementsHidden={dialog !== null} aria-hidden={dialog !== null}
          importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 16, paddingRight: insets.right + 16,
          }]}>
          <View style={styles.content}>
            <View style={styles.toolbar}>
              <Button label={t('allGames')} variant="tool" style={styles.toolText} onPress={() => router.dismissTo('/')} />
              {playable && (
                <View style={styles.tools}>
                  <Button label={t('rules')} icon="book" iconSize={17} variant="tool" iconOnly={compact}
                    style={!compact && styles.toolText}
                    onPress={() => setDialog('rules')} />
                  <Button label={t(sound ? 'turnSoundOff' : 'turnSoundOn')} icon={sound ? 'speaker' : 'mute'}
                    iconOnly variant="tool" silent disabled={!session} onPress={() => {
                      setSession(current => current && {
                        ...current, config: { ...current.config, sound: !current.config.sound },
                      });
                    }} />
                  <Button label={t('settings')} icon="gear" iconOnly variant="tool"
                    disabled={!session} onPress={() => setDialog('settings')} />
                </View>
              )}
            </View>
            <View style={styles.brand}>
              {!active && <Image source={crosswordLogo} contentFit="contain" style={styles.logo}
                aria-hidden importantForAccessibility="no-hide-descendants" />}
              <Text accessibilityRole="header" aria-level={1} style={[gameStyles.heading, styles.title, rtl && styles.rtlText]}>
                {t('crossword')}
              </Text>
            </View>
            <Board style={styles.board} border={2}>{boardContent}</Board>
          </View>
        </ScrollView>
        {dialog === 'rules' && (
          <Sheet title={t('rules')} onClose={() => setDialog(null)}
            footer={<Button label={t('understood')} icon="check" onPress={() => setDialog(null)} />}>
            <View style={styles.rules}>
              <Text style={[gameStyles.paragraph, rtl && styles.rtlText]}>{t('crosswordRules')}</Text>
              <Text style={[gameStyles.paragraph, rtl && styles.rtlText]}>{t('crosswordRulesCheck')}</Text>
            </View>
          </Sheet>
        )}
        {dialog === 'settings' && (
          <CrosswordSettings initial={{ language, level, sound }} inRound={!!active}
            onClose={() => setDialog(null)} onSave={options => {
              if (options.language !== language) {
                choosePuzzle();
                setSelectedId(undefined);
              }
              setSession(current => current && {
                ...current,
                language: options.language,
                crosswordLevel: options.level,
                config: { ...current.config, sound: options.sound },
              });
              setDialog(null);
            }} />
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
  brand: { gap: 12 },
  logo: { width: '100%', aspectRatio: 3 },
  title: { color: palette.white, fontSize: 29, lineHeight: 36 },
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
