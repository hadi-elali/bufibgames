import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { bold, Button, styles as gameStyles } from '@/game/ui';

import { useRecitation } from './recitation';
import { mixVerseIndices, type VerseRainSpeed } from './round';
import { basmala, verseText, type Surah } from './surahs';

const travel = 86;
const arabicLocale = Platform.OS === 'web' ? { lang: 'ar', dir: 'rtl' as const } : {};
const reduceMotionQuery = '(prefers-reduced-motion: reduce)';

function useFall(speed: VerseRainSpeed, paused: boolean) {
  const [offset] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(() =>
    Platform.OS !== 'web' || typeof window === 'undefined' || window.matchMedia(reduceMotionQuery).matches);

  useEffect(() => {
    let active = true;
    if (Platform.OS === 'web') {
      const preference = window.matchMedia(reduceMotionQuery);
      preference.addEventListener('change', update);
      return () => preference.removeEventListener('change', update);
    }

    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (active) setReduceMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { active = false; subscription.remove(); };

    function update(event: MediaQueryListEvent) {
      setReduceMotion(event.matches);
    }
  }, []);

  const moving = speed !== 'still' && !reduceMotion;
  useEffect(() => {
    if (!moving || paused) return;
    let active = true;
    let animation: Animated.CompositeAnimation | undefined;
    offset.stopAnimation(position => {
      if (!active || position >= travel) return;
      animation = Animated.timing(offset, {
        toValue: travel,
        duration: (travel - position) / travel * (speed === 'slow' ? 5500 : 3200),
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
        isInteraction: false,
      });
      animation.start();
    });
    return () => { active = false; animation?.stop(); };
  }, [moving, offset, paused, speed]);

  return { offset, moving };
}

export function VerseRainGame({ surah, speed, sound, enabled, onReplay, onChange }: {
  surah: Surah;
  speed: VerseRainSpeed;
  sound: boolean;
  enabled: boolean;
  onReplay: () => void;
  onChange: () => void;
}) {
  const { t, language } = useGameTranslation();
  const [order] = useState(() => mixVerseIndices(surah.verses.length));
  const [collected, setCollected] = useState(0);
  const [wrong, setWrong] = useState<number>();
  const [focusedVerse, setFocusedVerse] = useState<number>();
  const [showHint, setShowHint] = useState(false);
  const next = useRef(0);
  const audio = useRecitation(surah, sound && enabled);
  const total = surah.verses.length;
  const complete = collected === total;
  const { offset, moving } = useFall(speed, !enabled || complete);
  const number = new Intl.NumberFormat(language).format;

  function collect(index: number) {
    if (!enabled || index < next.current) return;
    if (index !== next.current) {
      setWrong(index);
      return;
    }

    next.current++;
    setWrong(undefined);
    setShowHint(false);
    setCollected(next.current);
    audio.play(next.current === total ? 'surah' : index);
  }

  function hint() {
    setWrong(undefined);
    if (sound && !audio.error) {
      audio.play(collected);
    } else {
      setShowHint(true);
    }
  }

  const status = complete
    ? t('verseRainComplete')
    : t(wrong === undefined ? 'verseRainFind' : 'verseRainTryAgain', { next: number(collected + 1) });

  return (
    <>
      <View style={styles.roundHeading}>
        <Text accessibilityRole="header" aria-level={2} style={styles.surahName}>{t(surah.title)}</Text>
        <Text style={styles.progress}>{t('verseRainProgress', { count: number(collected), total: number(total) })}</Text>
      </View>
      <Text accessibilityLiveRegion="polite" aria-live="polite"
        style={[styles.status, wrong !== undefined && styles.errorText]}>{status}</Text>
      <View style={styles.controls}>
        {sound && (
          <Button variant="secondary" style={styles.control} silent
            label={t(audio.playing ? 'verseRainStopAudio' : 'verseRainListenSurah')}
            disabled={!audio.ready}
            icon={audio.playing ? 'pause' : 'speaker'} iconSize={17} onPress={() => {
              if (audio.playing) audio.stop();
              else audio.play('surah');
            }} />
        )}
        {!complete && (
          <Button variant="secondary" style={styles.control} silent
            label={t(sound && !audio.error ? 'verseRainListenNext' : 'verseRainShowNext')}
            disabled={sound && !audio.error && !audio.ready}
            icon={sound && !audio.error ? 'speaker' : 'eye'} iconSize={17} onPress={hint} />
        )}
      </View>
      {sound && audio.error && (
        <Text accessibilityLiveRegion="polite" aria-live="polite"
          style={[gameStyles.paragraph, styles.errorText]}>{t('verseRainAudioError')}</Text>
      )}
      {!complete && (
        <View style={styles.sky}>
          <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
            <LinearGradient colors={['#D6EEE9', '#EFF5E9', '#E4EED9']} style={StyleSheet.absoluteFill} />
            <View style={[styles.cloud, styles.cloudLeft]} />
            <View style={[styles.cloud, styles.cloudRight]} />
            <View style={styles.horizon} />
          </View>
          <Animated.View style={[styles.cards, { transform: [{ translateY: moving ? offset : 0 }] },
            moving && styles.fallingCards]}>
            {order.map(index => {
              const text = verseText(surah, index);
              const found = index < collected;
              return (
                <View key={index} aria-hidden={found} importantForAccessibility={found ? 'no-hide-descendants' : 'auto'}
                  pointerEvents={found ? 'none' : 'auto'}
                  style={[styles.card, found && styles.hidden, wrong === index && styles.wrong,
                    showHint && collected === index && styles.highlight]}>
                  <Pressable {...arabicLocale} accessibilityRole="button" accessibilityLanguage="ar"
                    accessibilityLabel={text} disabled={found || !enabled} onPress={() => collect(index)}
                    onFocus={() => setFocusedVerse(index)} onBlur={() => setFocusedVerse(undefined)}
                    style={({ pressed }) => [styles.cardTap, pressed && styles.tapped,
                      focusedVerse === index && styles.focus]}>
                    <Text style={styles.arabic}>{text}</Text>
                  </Pressable>
                  {sound && (
                    <Button label={t('verseRainListenVerse')} icon="speaker" iconSize={16} iconOnly variant="link" silent
                      disabled={found || !enabled || !audio.ready} style={styles.preview} onPress={() => audio.play(index)} />
                  )}
                </View>
              );
            })}
          </Animated.View>
        </View>
      )}
      {collected > 0 && (
        <View style={styles.collection}>
          {complete && <Text {...arabicLocale} accessibilityLanguage="ar" style={styles.arabic}>{basmala}</Text>}
          {surah.verses.slice(0, collected).map((_, index) => (
            <View key={index} style={[styles.collected, audio.verse === index && styles.highlight]}>
              <Text style={styles.verseNumber}>{number(index + 1)}</Text>
              <Text {...arabicLocale} accessibilityLanguage="ar" style={[styles.arabic, styles.collectedText]}>
                {verseText(surah, index)}
              </Text>
            </View>
          ))}
        </View>
      )}
      {complete && <Button label={t('verseRainReplay')} icon="replay" onPress={onReplay} />}
      <Button label={t('verseRainChange')} variant="secondary" onPress={onChange} />
    </>
  );
}

const styles = StyleSheet.create({
  roundHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  surahName: { color: palette.ink, fontFamily: bold, fontSize: 24 },
  progress: { backgroundColor: palette.mint, color: palette.ink, fontFamily: bold, fontSize: 14,
    borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5 },
  status: { color: palette.primary, fontFamily: bold, fontSize: 17, textAlign: 'center' },
  errorText: { color: palette.error },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  control: { width: 'auto', flexGrow: 1, paddingHorizontal: 10 },
  sky: {
    position: 'relative', borderWidth: 1, borderColor: '#B8D7D1', borderRadius: 18,
    overflow: 'hidden', backgroundColor: palette.mint,
  },
  cloud: { position: 'absolute', backgroundColor: '#FFFFFF9C', borderRadius: 64, width: 180, height: 48 },
  cloudLeft: { top: '18%', left: -52, transform: [{ rotate: '-12deg' }] },
  cloudRight: { bottom: '29%', right: -52, transform: [{ rotate: '10deg' }] },
  horizon: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 16, backgroundColor: '#B5D9C6' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, padding: 8, marginBottom: 16 },
  fallingCards: { marginBottom: travel + 16 },
  card: {
    width: '48%', minHeight: 65, flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: palette.surface, borderRadius: 12, borderWidth: 2, borderColor: '#D5E4D9',
    boxShadow: '0px 3px 6px #153B361A',
  },
  cardTap: { flex: 1, justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 9, borderRadius: 10 },
  arabic: { color: palette.ink, writingDirection: 'rtl', textAlign: 'center', fontSize: 20, lineHeight: 32 },
  preview: { width: 44, minHeight: 44, alignSelf: 'center', paddingHorizontal: 0 },
  focus: { outlineColor: palette.primary, outlineStyle: 'solid', outlineWidth: 2 },
  tapped: { backgroundColor: palette.mint },
  hidden: { opacity: 0 },
  wrong: { borderColor: palette.error, backgroundColor: palette.errorSurface },
  highlight: { borderColor: palette.goldStrong, backgroundColor: palette.gold },
  collection: { gap: 6 },
  collected: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 10, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.mint,
  },
  collectedText: { flex: 1 },
  verseNumber: { backgroundColor: palette.surface, color: palette.primary, fontFamily: bold, fontSize: 14,
    minWidth: 26, paddingVertical: 3, borderRadius: 12, textAlign: 'center' },
});
