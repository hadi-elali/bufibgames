import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { bold, Button, styles as gameStyles, useClickSound } from '@/game/ui';

import { alphabets, guessLetter, letterKey, roundProgress, startRound } from './round';

const spentBeadColor = '#B6BDB9';

function Tasbih({ misses, limit }: { misses: number; limit: number }) {
  const radius = limit > 7 ? 10 : 13;
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.tasbih}>
      <Svg width="100%" height={138} viewBox="0 0 208 138" fill="none">
        <Path d="M104 14a58 37 0 1 1 0 74 58 37 0 1 1 0-74ZM104 88v27"
          stroke={palette.primary} strokeWidth={2.5} strokeLinecap="round" />
        <Path d="M104 98l6 6-6 6-6-6z" fill={palette.mintStrong} stroke={palette.primary} strokeWidth={2} />
        <Path d="M100 114h8l6 18q-10 5-20 0z" fill={palette.primary} />
        <Path d="M101 119l-2 11M104 119v12M107 119l2 11" stroke={palette.mintStrong} strokeWidth={1.5} strokeLinecap="round" />
        {Array.from({ length: limit }, (_, index) => {
          const angle = 2 * Math.PI * (index + 0.5) / limit - Math.PI / 2;
          const x = 104 + 58 * Math.cos(angle);
          const y = 51 + 37 * Math.sin(angle);
          const available = index >= misses;
          return (
            <G key={index}>
              <Circle cx={x} cy={y} r={radius} fill={available ? palette.goldStrong : spentBeadColor}
                stroke={available ? palette.ink : palette.muted} strokeWidth={2} />
              {available && <Path d={`M${x - 6} ${y - 2}q2-6 8-6`} stroke={palette.gold} strokeWidth={2.5} strokeLinecap="round" />}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

export function HangmanGame({ words, missLimit, keyboardEnabled = true }: {
  words: readonly string[]; missLimit: number; keyboardEnabled?: boolean;
}) {
  const { t, language, direction, rtl, webLocale } = useGameTranslation();
  const click = useClickSound();
  const [round, setRound] = useState(() => words.length ? startRound(words, language, missLimit) : null);
  const progress = round && roundProgress(round);
  const playing = progress?.outcome === 'playing';
  const guesses = round?.guesses;

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web' || !playing || !keyboardEnabled || !guesses) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.metaKey) return;
      if (event.ctrlKey && !event.getModifierState('AltGraph')) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;
      const letter = letterKey(event.key, language);
      if (!letter || (event.altKey && /^[A-Z]$/.test(letter))) return;

      event.preventDefault();
      if (guesses?.includes(letter)) return;
      click();
      setRound(current => current && guessLetter(current, letter));
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [click, guesses, keyboardEnabled, language, playing]));

  if (!round || !progress) {
    return words.length
      ? <Button label={t('start')} icon="play" onPress={() => setRound(startRound(words, language, missLimit))} />
      : <Text accessibilityLiveRegion="polite" style={gameStyles.paragraph}>{t('noGameWords')}</Text>;
  }

  const { letters, misses, outcome } = progress;

  const tokens = round.word.split(/[ \u200C]/u).map(part => [...part].map(character => {
    const letter = letterKey(character, language);
    const display = rtl ? character : letter ?? character;
    return { letter, visible: !letter || !playing || round.guesses.includes(letter) ? display : '' };
  }));
  const wordLabel = playing ? tokens.map(part => part.map(({ visible }) => visible || t('hangmanBlank')).join(' ')).join(', ') : round.word;
  const attempts = t('hangmanMisses', { misses, max: round.missLimit });
  const message = outcome === 'won' ? t('hangmanWon') : t('hangmanLost', { word: round.word });

  return (
    <>
      <View style={styles.progressPanel}>
        <Tasbih misses={misses} limit={round.missLimit} />
        <Text aria-live={playing ? 'polite' : 'off'} accessibilityLiveRegion={playing ? 'polite' : 'none'}
          style={[styles.attempts, outcome === 'lost' && styles.loss]}>{attempts}</Text>
      </View>
      <View {...webLocale} role="img" accessibilityLabel={t('hangmanWord', { word: wordLabel })}
        accessible style={[styles.word, { direction }]}>
        {tokens.map((part, index) => (
          <View key={index} aria-hidden style={styles.wordPart}>
            {part.map(({ letter, visible }, position) => (
              <Text key={position} style={[styles.letter, letter && styles.slot]}>{visible}</Text>
            ))}
          </View>
        ))}
      </View>
      {!playing && (
        <Text aria-live="polite" accessibilityLiveRegion="polite"
          style={[styles.message, outcome === 'lost' && styles.loss]}>{message}</Text>
      )}
      <View {...webLocale} role="group" accessibilityLabel={t('letterKeyboard')} style={[styles.keyboard, { direction }]}>
        {alphabets[language].map(letter => {
          const used = round.guesses.includes(letter);
          const correct = letters.includes(letter);
          return (
            <Button key={letter} label={letter} variant="tool" disabled={used || !playing}
              style={[styles.key, used && (correct ? styles.correct : styles.incorrect)]}
              textStyle={used && !correct ? styles.incorrectText : undefined}
              onPress={() => setRound(current => current && guessLetter(current, letter))} />
          );
        })}
      </View>
      {!words.length && <Text accessibilityLiveRegion="polite" style={gameStyles.paragraph}>{t('noGameWords')}</Text>}
      <Button label={t('newGame')} icon="replay" disabled={!words.length}
        onPress={() => setRound(startRound(words, language, missLimit, round.word))} />
    </>
  );
}

const styles = StyleSheet.create({
  progressPanel: { alignItems: 'center', gap: 6, backgroundColor: palette.mint, borderRadius: 16, padding: 10 },
  tasbih: { width: '100%', maxWidth: 208 },
  attempts: {
    color: palette.ink, fontFamily: bold, fontSize: 15, backgroundColor: palette.surface,
    borderRadius: 18, paddingHorizontal: 12, paddingVertical: 5, textAlign: 'center',
  },
  word: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 12, rowGap: 8 },
  wordPart: { maxWidth: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  letter: { color: palette.ink, fontFamily: bold, fontSize: 21, minWidth: 12, minHeight: 31, textAlign: 'center' },
  slot: { minWidth: 22, borderBottomWidth: 2, borderBottomColor: palette.primary },
  message: { ...gameStyles.paragraph, color: palette.ink, fontFamily: bold, textAlign: 'center', backgroundColor: palette.mint, borderRadius: 12, padding: 9 },
  loss: { color: palette.error, backgroundColor: palette.errorSurface },
  keyboard: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  key: { width: 44, borderRadius: 13 },
  correct: { backgroundColor: palette.mint, borderColor: palette.primary, opacity: 1 },
  incorrect: { backgroundColor: palette.errorSurface, borderColor: palette.error, opacity: 1 },
  incorrectText: { color: palette.error, textDecorationLine: 'line-through' },
});
