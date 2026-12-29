import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { useGameTranslation, type Language } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { useGameSound } from '@/game/sound';
import { Board, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { hangmanLogo } from '@/games/catalog';
import { useHangmanWords } from '@/games/hangman/catalog';
import { HangmanRules, HangmanSettings, HangmanSetup, type HangmanOptions } from '@/games/hangman/dialogs';
import { HangmanGame } from '@/games/hangman/game';
import { defaultMissLimit } from '@/games/hangman/round';
import { canPlayGame, useGameStatus } from '@/games/status';

const background = require('@/assets/game/tasbih-background.jpg');

export function generateMetadata(): Metadata {
  return {
    title: 'Hangmann - Shia Edition',
    description: 'Errate Begriffe rund um den schiitischen Islam, bevor alle Tasbih-Perlen grau werden.',
  };
}

export default function HangmanScreen() {
  const { direction, language, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const [dialog, setDialog] = useState<'rules' | 'settings' | null>(null);
  const [started, setStarted] = useState(false);
  const [setupDraft, setSetupDraft] = useState<HangmanOptions | null>(null);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const status = useGameStatus('hangman');
  const level = session?.tasbihLevel ?? 3;
  const missLimit = session?.tasbihMissLimit ?? defaultMissLimit;
  const sound = session?.config.sound ?? true;
  const options = { level, missLimit, sound };
  const setupOptions = setupDraft ?? options;
  const words = useHangmanWords(session ? status : 'loading', started ? level : setupOptions.level, language);
  const playable = canPlayGame(status);
  const ready = playable && !!session && (fontsLoaded || !!fontError);
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);
  const closeDialog = () => setDialog(null);

  function saveOptions(values: HangmanOptions, nextLanguage: Language = language) {
    setSession(current => current && {
      ...current, language: nextLanguage, tasbihLevel: values.level, tasbihMissLimit: values.missLimit,
      config: { ...current.config, sound: values.sound },
    });
    setSetupDraft(null);
  }

  let boardContent = (
    <Text aria-live="polite" accessibilityLiveRegion="polite" style={[gameStyles.paragraph, gameStyles.centered]}>
      {status === 'loading' || playable ? t('hangmanLoading') : t('gameUnavailable')}
    </Text>
  );

  if (ready) {
    if (!started) {
      boardContent = (
        <HangmanSetup values={setupOptions} canStart={!!words?.length} empty={words?.length === 0}
          onChange={update => setSetupDraft(current => update(current ?? options))}
          onStart={() => {
            saveOptions(setupOptions);
            setStarted(true);
          }} />
      );
    } else if (words) {
      boardContent = <HangmanGame key={language} words={words} missLimit={missLimit} keyboardEnabled={dialog === null} />;
    }
  }

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
          <Image source={background} contentFit="cover" loading="eager" style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['#092B278C', '#092B2733', '#092B27DB']} style={StyleSheet.absoluteFill} />
        </View>
        <ScrollView accessibilityElementsHidden={dialog !== null} aria-hidden={dialog !== null}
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
                  <Button label={t('rules')} icon="book" iconSize={17} variant="tool" style={styles.toolText} onPress={() => setDialog('rules')} />
                  <Button label={t('settings')} icon="gear" iconOnly variant="tool" disabled={!ready} onPress={() => setDialog('settings')} />
                </View>
              )}
            </View>
            <View style={styles.brand}>
              {!started && <Image source={hangmanLogo} contentFit="contain" loading="eager" style={styles.logo}
                aria-hidden accessible={false} />}
              <Text accessibilityRole="header" aria-level={1} style={[gameStyles.heading, styles.title]}>{t('hangman')}</Text>
            </View>
            <Board style={styles.board} border={2}>
              {boardContent}
            </Board>
          </View>
        </ScrollView>
        {dialog === 'rules' && <HangmanRules onClose={closeDialog} />}
        {dialog === 'settings' && (
          <HangmanSettings initial={started ? options : setupOptions} inRound={started} onClose={closeDialog}
            onSave={(values, nextLanguage) => {
              saveOptions(values, nextLanguage);
              closeDialog();
            }} />
        )}
      </View>
    </ClickSound.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.primaryDark },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 520, gap: 16 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tools: { flexDirection: 'row', gap: 8 },
  toolText: { gap: 6, paddingHorizontal: 11 },
  brand: { gap: 12 },
  logo: { width: '100%', aspectRatio: 3 },
  title: { color: palette.white, fontSize: 31, lineHeight: 36, textAlign: 'center' },
  board: { gap: 16, padding: 14 },
});
