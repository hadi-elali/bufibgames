import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, bold, Button, ClickSound, gameFonts, styles as gameStyles } from '@/game/ui';
import { memoryLogo } from '@/games/catalog';
import type { MemoryItem } from '@/games/content';
import { useMemoryDecks } from '@/games/memory/catalog';
import { MemoryGame } from '@/games/memory/game';
import { createMemoryRound, fullMemorySize, memoryExample, revealMemoryCard, type MemoryCard, type MemoryRound } from '@/games/memory/round';
import { MemorySettings, MemorySizeOptions, type MemoryOptions } from '@/games/memory/settings';

const background = require('@/assets/game/memory-background.jpg');

export function generateMetadata(): Metadata {
  return { title: 'Ahlul Bayt Memory', description: 'Finde zu jedem Namen den passenden Titel.' };
}

export default function MemoryScreen() {
  const { direction, language, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const [dialog, setDialog] = useState<'rules' | 'settings' | null>(null);
  const [round, setRound] = useState<MemoryRound | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const decks = useMemoryDecks(language);
  const selectedDeck = decks?.find(deck => deck.id === selectedId) ?? null;
  const pairCount = (round ? round.deck : selectedDeck)?.pairs.length ?? fullMemorySize;
  const canChooseDeck = !!decks?.length;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const ready = !!session && (fontsLoaded || !!fontError) && (round !== null || decks !== null);
  const size = session?.memorySize ?? fullMemorySize;
  const sound = session?.config.sound ?? true;
  const [exampleName, exampleTitle] = memoryExample(language);
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);
  const closeDialog = () => setDialog(null);

  useEffect(() => {
    if (!round || round.open.length !== 2 || dialog) return;
    const timer = setTimeout(() => {
      setRound(current => current === round ? { ...round, open: [] } : current);
    }, 1100);
    return () => clearTimeout(timer);
  }, [round, dialog]);

  function startRound(deck: MemoryItem | null) {
    setRound(createMemoryRound(size, deck));
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function chooseDeck() {
    setRound(null);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function reveal(card: MemoryCard) {
    if (!round || dialog || round.open.length === 2) return;
    click(round.open[0]?.pair === card.pair);
    setRound(current => current && revealMemoryCard(current, card));
  }

  function saveSettings(options: MemoryOptions) {
    setSession(current => current && {
      ...current, language: options.language, memorySize: options.size,
      config: { ...current.config, sound: options.sound },
    });
    closeDialog();
  }

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
          <Image source={background} contentFit="cover" loading="eager" style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['#101C3A46', '#101C3A0D', '#101C3AA6']} style={StyleSheet.absoluteFill} />
        </View>
        <ScrollView ref={scroll} accessibilityElementsHidden={dialog !== null} aria-hidden={dialog !== null}
          importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 16, paddingRight: insets.right + 16,
          }]}>
          <View style={[styles.content, round && round.cards.length >= 8 && styles.playing]}>
            <View style={styles.toolbar}>
              <Button label={t('allGames')} variant="tool" style={styles.toolText} onPress={() => router.dismissTo('/')} />
              <View style={styles.tools}>
                <Button label={t('rules')} icon="book" iconSize={17} variant="tool" style={styles.toolText} onPress={() => setDialog('rules')} />
                <Button label={t('settings')} icon="gear" iconOnly variant="tool" disabled={!ready} onPress={() => setDialog('settings')} />
              </View>
            </View>
            <View style={styles.brand}>
              {!round && <Image source={memoryLogo} contentFit="contain" loading="eager" style={styles.logo} aria-hidden accessible={false} />}
              <Text accessibilityRole="header" aria-level={1} style={[gameStyles.heading, styles.title]}>{t('memory')}</Text>
            </View>
            <Board style={styles.board} border={2}>
              {!ready ? (
                <Text accessibilityLiveRegion="polite" aria-live="polite" style={[gameStyles.paragraph, gameStyles.centered]}>
                  {t('memoryLoading')}
                </Text>
              ) : round ? (
                <MemoryGame round={round} onReveal={reveal} onRestart={() => startRound(round.deck)}
                  onChooseDeck={canChooseDeck || round.deck ? chooseDeck : undefined} />
              ) : (
                <>
                  {canChooseDeck && (
                    <View style={styles.deckChoices}>
                      <Text accessibilityRole="header" aria-level={2} style={styles.deckHeading}>{t('memoryChooseDeck')}</Text>
                      <Button label={t('memoryStandardDeck')} variant="secondary" selected={!selectedDeck}
                        onPress={() => setSelectedId(null)} />
                      {decks?.map(deck => (
                        <Button key={deck.id} label={deck.title} variant="secondary" selected={deck.id === selectedDeck?.id}
                          onPress={() => setSelectedId(deck.id)} />
                      ))}
                    </View>
                  )}
                  <Text style={[gameStyles.paragraph, gameStyles.centered]}>
                    {t(selectedDeck ? 'memoryCustomDescription' : 'memoryDescription')}
                  </Text>
                  {!selectedDeck && (
                    <View style={styles.example}>
                      <View style={styles.exampleCard}>
                        <Text style={styles.exampleLabel}>{t('memoryName')}</Text>
                        <Text style={styles.exampleText}>{exampleName}</Text>
                      </View>
                      <View style={[styles.exampleCard, styles.exampleTitle]}>
                        <Text style={styles.exampleLabel}>{t('memoryTitle')}</Text>
                        <Text style={styles.exampleText}>{exampleTitle}</Text>
                      </View>
                    </View>
                  )}
                  <MemorySizeOptions size={size} pairCount={pairCount}
                    onSelect={next => setSession(current => current && { ...current, memorySize: next })} />
                  <Button label={t('start')} icon="play" variant="start" onPress={() => startRound(selectedDeck)} />
                </>
              )}
            </Board>
          </View>
        </ScrollView>
        {dialog === 'rules' && (
          <Sheet title={t('rules')} onClose={closeDialog}
            footer={<Button label={t('understood')} icon="check" onPress={closeDialog} />}>
            <Text style={gameStyles.paragraph}>{t('memoryRules')}</Text>
          </Sheet>
        )}
        {dialog === 'settings' && (
          <MemorySettings initial={{ language, size, sound }} pairCount={pairCount} roundSize={round ? round.cards.length / 2 : undefined}
            onClose={closeDialog} onSave={saveSettings} />
        )}
      </View>
    </ClickSound.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#142345' },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 520, gap: 16 },
  playing: { maxWidth: 900 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  tools: { flexDirection: 'row', gap: 8 },
  toolText: { gap: 6, paddingHorizontal: 11 },
  brand: { alignItems: 'center', gap: 6 },
  logo: { width: '100%', maxWidth: 430, aspectRatio: 3 },
  title: { color: palette.white, fontSize: 30, lineHeight: 36 },
  board: { gap: 14, padding: 12 },
  deckChoices: { gap: 8 },
  deckHeading: { color: palette.ink, fontFamily: bold, fontSize: 17 },
  example: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  exampleCard: {
    flex: 1, maxWidth: 170, alignItems: 'center', justifyContent: 'center', gap: 3, padding: 9, minHeight: 70,
    borderRadius: 13, borderWidth: 1, borderColor: '#ADC1DC', backgroundColor: '#E8F0FA',
  },
  exampleTitle: { backgroundColor: palette.gold, borderColor: '#D5A556' },
  exampleLabel: { color: palette.muted, fontFamily: bold, fontSize: 12 },
  exampleText: { color: palette.ink, fontFamily: bold, fontSize: 16, textAlign: 'center' },
});
