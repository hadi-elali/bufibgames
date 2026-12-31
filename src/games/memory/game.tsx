import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { Icon } from '@/game/icons';
import { useGameTranslation } from '@/game/i18n';
import { bold, Button, regular, styles as gameStyles } from '@/game/ui';

import { memoryFace, type MemoryCard, type MemoryRound } from './round';

const gap = 8;

export function MemoryGame({ round, onReveal, onRestart, onChooseDeck }: {
  round: MemoryRound;
  onReveal: (card: MemoryCard) => void;
  onRestart: () => void;
  onChooseDeck?: () => void;
}) {
  const { language, t } = useGameTranslation();
  const [gridWidth, setGridWidth] = useState(0);
  const [focused, setFocused] = useState<string>();
  const { cards, deck, matched, moves, open } = round;
  const total = cards.length / 2;
  const responsiveColumns = gridWidth >= 768 ? 7 : gridWidth >= 440 ? 4 : gridWidth >= 285 ? 3 : 2;
  const columns = total <= 3 ? Math.min(responsiveColumns, Math.max(total, 2)) : responsiveColumns;
  const cardWidth = Math.floor((gridWidth - (columns - 1) * gap) / columns);
  const won = matched.length === total;
  const numbers = new Intl.NumberFormat(language);

  return (
    <>
      {deck && <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{deck.title}</Text>}
      <View style={styles.toolbar}>
        <View style={styles.stats}>
          <Text aria-live="polite" accessibilityLiveRegion="polite" style={styles.progress}>
            {t(total === 1 ? 'memoryProgressSingle' : 'memoryProgress', {
              found: numbers.format(matched.length), total: numbers.format(total),
            })}
          </Text>
          <Text style={styles.moves}>{t('memoryMoves', { count: numbers.format(moves) })}</Text>
        </View>
        <View style={styles.actions}>
          {onChooseDeck && <Button label={t('memoryChangeDeck')} variant="tool" style={styles.restart} onPress={onChooseDeck} />}
          <Button label={t('newGame')} variant="tool" icon="replay" iconSize={17} style={styles.restart} onPress={onRestart} />
        </View>
      </View>
      <View style={styles.grid} onLayout={event => setGridWidth(event.nativeEvent.layout.width)}>
        {cardWidth > 0 && cards.map((card, index) => {
          const found = matched.includes(card.pair);
          const visible = found || open.includes(card);
          const isTitle = card.kind === 'title';
          const face = visible ? memoryFace(card, language, deck) : null;
          const side = deck ? (isTitle ? 'memorySecondCard' : 'memoryFirstCard') : (isTitle ? 'memoryTitle' : 'memoryName');
          const kind = face?.imam ? t('memoryImam', { number: numbers.format(face.imam) }) : t(side);
          const label = face ? [kind, face.text, found && t('memoryMatched')].filter(Boolean).join('. ')
            : t('memoryCovered', { number: numbers.format(index + 1) });
          return (
            <Pressable key={card.id} accessibilityRole="button" accessibilityLabel={label}
              accessibilityState={{ disabled: visible }} disabled={visible}
              onPress={() => onReveal(card)} onFocus={() => setFocused(card.id)} onBlur={() => setFocused(undefined)}
              style={({ pressed }) => [
                styles.card, { width: cardWidth }, face && (isTitle ? styles.titleCard : styles.nameCard),
                found && styles.matched, focused === card.id && gameStyles.focusLight, pressed && gameStyles.pressed,
              ]}>
              {face ? (
                <>
                  <View style={styles.cardHeading}>
                    {found && <Icon name="check" color={palette.primary} size={12} />}
                    <Text style={styles.kind}>{kind}</Text>
                  </View>
                  <Text style={styles.cardText}>{face.text}</Text>
                </>
              ) : (
                <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, styles.cardBack]}>
                  <View style={styles.diamond} />
                  <Text allowFontScaling={false} style={styles.star}>✦</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {won && (
        <View style={styles.result}>
          <Text accessibilityRole="header" aria-live="polite" accessibilityLiveRegion="polite" style={gameStyles.heading}>
            {t('memoryWon')}
          </Text>
          <Button label={t('newGame')} icon="replay" onPress={onRestart} />
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', flexShrink: 1, gap: 8 },
  stats: { gap: 2, flexShrink: 1 },
  progress: { color: palette.ink, fontFamily: bold, fontSize: 18 },
  moves: { color: palette.muted, fontFamily: regular, fontSize: 14 },
  restart: { height: 'auto', minHeight: 44, paddingVertical: 6, paddingHorizontal: 10, gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap },
  card: {
    minHeight: 100, paddingVertical: 6, paddingHorizontal: 5, gap: 4, alignItems: 'center', justifyContent: 'center',
    borderRadius: 13, borderWidth: 2, borderColor: '#213455', backgroundColor: '#263F67',
  },
  nameCard: { backgroundColor: '#E8F0FA', borderColor: '#ADC1DC' },
  titleCard: { backgroundColor: palette.gold, borderColor: '#D5A556' },
  matched: { backgroundColor: palette.mint, borderColor: '#619981' },
  cardBack: {
    margin: 4, borderRadius: 8, borderWidth: 1, borderColor: '#A4BCDE88',
    alignItems: 'center', justifyContent: 'center',
  },
  diamond: {
    position: 'absolute', width: 31, height: 31, borderWidth: 1, borderRadius: 5, borderColor: '#A4BCDE88',
    transform: [{ rotate: '45deg' }], backgroundColor: '#304C76',
  },
  star: { color: '#FFE0A0', fontSize: 27 },
  cardHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3 },
  kind: { color: palette.muted, fontFamily: bold, fontSize: 12, textAlign: 'center', flexShrink: 1 },
  cardText: { color: palette.ink, fontFamily: bold, fontSize: 15, textAlign: 'center', alignSelf: 'stretch' },
  result: { padding: 14, gap: 12, borderRadius: 16, backgroundColor: palette.mint },
});
