import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExternalLink } from '@/components/external-link';
import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, bold, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { verseRainLogo } from '@/games/catalog';
import { VerseRainGame } from '@/games/verse-rain/game';
import { VerseRainSettings } from '@/games/verse-rain/settings';
import { surahs } from '@/games/verse-rain/surahs';

export function generateMetadata(): Metadata {
  return {
    title: 'Versregen',
    description: 'Lerne die letzten fünf Suren des Korans mit fallenden Verskarten und Rezitation.',
  };
}

export default function VerseRainScreen() {
  const { direction, language, rtl, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const [dialog, setDialog] = useState<'rules' | 'settings' | 'sources' | null>(null);
  const [selected, setSelected] = useState(surahs[0]);
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const ready = !!session && (fontsLoaded || !!fontError);
  const sound = session?.config.sound ?? true;
  const speed = session?.verseRainSpeed ?? 'normal';
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);
  const closeDialog = () => setDialog(null);
  const number = new Intl.NumberFormat(language).format;

  function showTop() {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function startRound() {
    setStarted(true);
    setRound(current => current + 1);
    showTop();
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
              <View style={styles.tools}>
                <Button label={t('rules')} icon="book" iconSize={17} variant="tool" iconOnly={width <= 520}
                  style={width > 520 && styles.toolText} onPress={() => setDialog('rules')} />
                <Button label={t(sound ? 'turnSoundOff' : 'turnSoundOn')} icon={sound ? 'speaker' : 'mute'}
                  iconOnly variant="tool" silent disabled={!session} onPress={() => setSession(current => current && {
                    ...current, config: { ...current.config, sound: !current.config.sound },
                  })} />
                <Button label={t('settings')} icon="gear" iconOnly variant="tool" disabled={!ready}
                  onPress={() => setDialog('settings')} />
              </View>
            </View>
            <View style={styles.brand}>
              {!started && <Image source={verseRainLogo} contentFit="contain" loading="eager" style={styles.logo}
                aria-hidden accessible={false} />}
              <Text accessibilityRole="header" aria-level={1}
                style={[gameStyles.heading, styles.title, !started && language === 'de' && styles.hiddenTitle]}>
                {t('verseRain')}
              </Text>
            </View>
            <Board border={2} style={styles.board}>
              {ready && (started ? (
                <VerseRainGame key={round} surah={selected} speed={speed} sound={sound} enabled={!dialog}
                  onReplay={startRound} onChange={() => { setStarted(false); showTop(); }} />
              ) : (
                <>
                  <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{t('verseRainChoose')}</Text>
                  <Text style={[gameStyles.paragraph, gameStyles.centered]}>{t('verseRainInstruction')}</Text>
                  {surahs.map(surah => (
                    <Button key={surah.number} variant="secondary" style={styles.choice} selected={selected === surah}
                      label={`${number(surah.number)}. ${t(surah.title)}`} onPress={() => setSelected(surah)}>
                      <Text style={styles.choiceName}>{t(surah.title)}</Text>
                      {!rtl && <Text accessibilityLanguage="ar" style={styles.arabicName}>{surah.arabicName}</Text>}
                      <Text style={styles.number}>{number(surah.number)}</Text>
                    </Button>
                  ))}
                  <Button variant="start" label={t('start')} icon="play" onPress={startRound} />
                </>
              ))}
            </Board>
            <Button label={t('verseRainSources')} variant="tool" style={styles.sourceButton}
              onPress={() => setDialog('sources')} />
          </View>
        </ScrollView>
        {dialog === 'rules' && (
          <Sheet title={t('rules')} onClose={closeDialog}
            footer={<Button label={t('understood')} icon="check" onPress={closeDialog} />}>
            <View style={styles.sheetContent}>
              <Text style={gameStyles.paragraph}>{t('verseRainRules')}</Text>
              <Text style={gameStyles.paragraph}>{t('verseRainRulesFinish')}</Text>
            </View>
          </Sheet>
        )}
        {dialog === 'settings' && (
          <VerseRainSettings initial={{ language, speed, sound }} onClose={closeDialog} onSave={options => {
            setSession(current => current && {
              ...current, language: options.language, verseRainSpeed: options.speed,
              config: { ...current.config, sound: options.sound },
            });
            closeDialog();
          }} />
        )}
        {dialog === 'sources' && (
          <Sheet title={t('verseRainSources')} onClose={closeDialog}>
            <View style={styles.sheetContent}>
              <ExternalLink href="https://tanzil.net/" style={styles.sourceLink}>{t('verseRainTextSource')}</ExternalLink>
              <Text style={gameStyles.paragraph}>{t('verseRainAudioSource')}</Text>
              {surahs.map(surah => (
                <ExternalLink key={surah.number} href={surah.recording} style={styles.sourceLink}>
                  {t(surah.title)}
                </ExternalLink>
              ))}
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
  content: { width: '100%', maxWidth: 560, gap: 14 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tools: { flexDirection: 'row', gap: 8 },
  toolText: { gap: 6, paddingHorizontal: 11 },
  brand: { alignItems: 'center', gap: 7 },
  logo: { width: '100%', aspectRatio: 3 },
  title: { color: palette.white, fontSize: 32, lineHeight: 40 },
  hiddenTitle: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  board: { gap: 10, padding: 12 },
  choice: { gap: 10, paddingHorizontal: 12 },
  choiceName: { flex: 1, color: palette.ink, fontFamily: bold, fontSize: 17 },
  arabicName: { color: palette.muted, writingDirection: 'rtl', fontSize: 17 },
  number: { color: palette.ink, backgroundColor: palette.gold, borderRadius: 12,
    minWidth: 35, paddingHorizontal: 5, paddingVertical: 3, textAlign: 'center', fontFamily: bold, fontSize: 13 },
  sourceButton: { width: 'auto', alignSelf: 'center', paddingHorizontal: 15 },
  sheetContent: { gap: 10 },
  sourceLink: {
    color: palette.primary, fontFamily: bold, textDecorationLine: 'underline',
    paddingVertical: 7, minHeight: 44, fontSize: 16,
  },
});
