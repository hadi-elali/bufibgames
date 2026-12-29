import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useId, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { alphabets, letterKey } from '@/game/letters';
import { Sheet } from '@/game/sheet';
import { bold, Button, styles as gameStyles, useClickSound } from '@/game/ui';

import { editCell, moveCell, puzzleProgress, selectCell, selectClue, startPuzzle, type CrosswordPuzzle } from './round';

const directionLabels = { across: 'crosswordAcross', down: 'crosswordDown' } as const;
const arrows: Partial<Record<string, readonly [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};
const cellGap = 2;
const framePadding = 6;

export function CrosswordGame({ puzzle, canChange, keyboardEnabled, onChange }: {
  puzzle: CrosswordPuzzle; canChange: boolean; keyboardEnabled: boolean; onChange: () => void;
}) {
  const { t, rtl, language, direction, webLocale } = useGameTranslation();
  const click = useClickSound();
  const gridId = useId();
  const [round, setRound] = useState(() => startPuzzle(puzzle));
  const [showClues, setShowClues] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);
  const { filled, total, wrong, won } = puzzleProgress(puzzle, round);
  const keyboardActive = keyboardEnabled && !showClues && !won;
  const clue = puzzle.clues[round.clue];
  const columns = puzzle.grid[0].length;
  const cellSize = Math.max(28, Math.min(42,
    Math.floor(((gridWidth || 260) - framePadding * 2 - (columns - 1) * cellGap) / columns)));

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web' || !keyboardActive) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.metaKey ||
          (event.ctrlKey && !event.getModifierState('AltGraph'))) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;

      const movement = arrows[event.key];
      if (movement && !event.altKey && target instanceof Node && document.getElementById(gridId)?.contains(target)) {
        event.preventDefault();
        const [rowStep, columnStep] = movement;
        setRound(current => moveCell(puzzle, current, rowStep, rtl ? -columnStep : columnStep));
        return;
      }

      const letter = letterKey(event.key, language);
      if (!letter && event.key !== 'Backspace') return;
      if (event.altKey && (!letter || /^[A-Z]$/.test(letter))) return;
      event.preventDefault();
      if (event.repeat && letter) return;
      click();
      setRound(current => editCell(puzzle, current, letter));
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [click, gridId, keyboardActive, language, puzzle, rtl]));

  useEffect(() => {
    if (Platform.OS !== 'web' || !keyboardActive) return;
    if (document.getElementById(gridId)?.contains(document.activeElement)) {
      document.getElementById(`${gridId}-${round.cell}`)?.focus();
    }
  }, [gridId, keyboardActive, round.cell]);

  function chooseClue(index: number) {
    setRound(current => selectClue(puzzle, current, index));
  }

  function describeClue(entry: CrosswordPuzzle['clues'][number]) {
    return t('crosswordClueLabel', {
      number: entry.number, direction: t(directionLabels[entry.direction]), length: entry.cells.length,
    });
  }

  const message = won ? t('crosswordWon') : wrong.size ? t('crosswordWrong')
    : round.checked ? t('crosswordIncomplete') : '';

  return (
    <>
      <View accessibilityElementsHidden={showClues} aria-hidden={showClues}
        importantForAccessibility={showClues ? 'no-hide-descendants' : 'auto'} style={styles.game}>
        <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{puzzle.title}</Text>
        {!won && (
          <View style={styles.cluePanel}>
            <Button label={t('crosswordPrevious')} variant="tool" iconOnly
              onPress={() => chooseClue((round.clue + puzzle.clues.length - 1) % puzzle.clues.length)}>
              <Text aria-hidden style={styles.arrow}>{rtl ? '›' : '‹'}</Text>
            </Button>
            <View aria-live="polite" accessibilityLiveRegion="polite" style={styles.activeClue}>
              <Text style={[styles.clueLabel, rtl && styles.rtlText]}>{describeClue(clue)}</Text>
              <Text style={[gameStyles.paragraph, styles.clueText, rtl && styles.rtlText]}>{clue.text}</Text>
            </View>
            <Button label={t('crosswordNext')} variant="tool" iconOnly
              onPress={() => chooseClue((round.clue + 1) % puzzle.clues.length)}>
              <Text aria-hidden style={styles.arrow}>{rtl ? '‹' : '›'}</Text>
            </Button>
          </View>
        )}
        <ScrollView {...webLocale} horizontal style={styles.gridScroll} contentContainerStyle={styles.gridContent}
          onLayout={event => setGridWidth(event.nativeEvent.layout.width)}>
          <View nativeID={gridId} role="group" accessibilityLabel={t('crosswordGrid')}
            style={[styles.grid, { direction }]}>
            {puzzle.grid.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((cell, columnIndex) => {
                  const size = { width: cellSize, height: cellSize };
                  if (!cell) return <View key={columnIndex} aria-hidden style={size} />;
                  const selected = !won && cell.id === round.cell;
                  const incorrect = wrong.has(cell.id);
                  const letter = round.letters[cell.id];
                  const value = incorrect ? t('crosswordWrongCell', { letter }) : letter ?? t('crosswordBlank');
                  return (
                    <Pressable key={columnIndex} nativeID={`${gridId}-${cell.id}`} tabIndex={selected ? 0 : -1}
                      disabled={won} accessibilityRole="button" aria-pressed={selected}
                      accessibilityState={{ selected, disabled: won }}
                      accessibilityLabel={t('crosswordCell', { row: cell.row + 1, column: cell.column + 1, value })}
                      onPress={() => {
                        click();
                        setRound(current => selectCell(puzzle, current, cell.id));
                      }}
                      style={[styles.cell, size, (won || clue.cells.includes(cell.id)) && styles.clueCell,
                        selected && styles.selectedCell, incorrect && styles.incorrectCell]}>
                      {cell.number !== undefined && (
                        <Text aria-hidden maxFontSizeMultiplier={1.2} style={styles.cellNumber}>{cell.number}</Text>
                      )}
                      <Text aria-hidden maxFontSizeMultiplier={1.25} style={[styles.letter, cellSize < 34 && styles.smallLetter]}>
                        {letter}
                      </Text>
                      {incorrect && <Text aria-hidden maxFontSizeMultiplier={1.2} style={styles.incorrectMark}>×</Text>}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
        <View aria-live="polite" accessibilityLiveRegion="polite" style={styles.feedback}>
          <Text style={styles.progress}>{t('crosswordProgress', { filled, total })}</Text>
          {!!message && <Text style={[styles.message, wrong.size > 0 && styles.error]}>{message}</Text>}
        </View>
        {!won && (
          <>
            <View role="group" accessibilityLabel={t('letterKeyboard')} style={styles.keyboard}>
              {alphabets[language].map(letter => (
                <Button key={letter} label={letter} variant="tool" style={styles.key}
                  onPress={() => setRound(current => editCell(puzzle, current, letter))} />
              ))}
              <Button label={t('crosswordDelete')} variant="tool" icon="backspace" iconOnly iconSize={19}
                style={[styles.key, styles.deleteKey]} onPress={() => setRound(current => editCell(puzzle, current, null))} />
            </View>
            <Button label={t('crosswordCheck')} icon="check" disabled={filled === 0}
              onPress={() => setRound(current => ({ ...current, checked: true }))} />
          </>
        )}
        <View style={styles.actions}>
          {!won && <Button label={t('crosswordClues')} variant="secondary" icon="book" style={styles.action}
            onPress={() => setShowClues(true)} />}
          <Button label={t(canChange ? 'crosswordChangePuzzle' : 'newGame')} variant="secondary" icon="replay"
            style={styles.action} onPress={canChange ? onChange : () => setRound(startPuzzle(puzzle))} />
        </View>
      </View>
      {showClues && (
        <Sheet title={t('crosswordClues')} onClose={() => setShowClues(false)}>
          {(['across', 'down'] as const).map(clueDirection => (
            <View key={clueDirection} style={styles.clueGroup}>
              <Text accessibilityRole="header" style={[gameStyles.heading, styles.groupTitle, rtl && styles.rtlText]}>
                {t(directionLabels[clueDirection])}
              </Text>
              {puzzle.clues.map((entry, index) => entry.direction === clueDirection && (
                <Button key={index} label={`${describeClue(entry)}. ${entry.text}`} variant="secondary"
                  selected={index === round.clue} style={styles.clueButton} onPress={() => {
                    chooseClue(index);
                    setShowClues(false);
                  }}>
                  <Text style={[styles.clueText, styles.clueOption, rtl && styles.rtlText]}>
                    {entry.number}. {entry.text}
                  </Text>
                </Button>
              ))}
            </View>
          ))}
        </Sheet>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  game: { gap: 12 },
  cluePanel: {
    flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, backgroundColor: palette.mint, borderRadius: 16,
  },
  activeClue: { flex: 1, gap: 2 },
  arrow: { color: palette.primary, fontFamily: bold, fontSize: 28, lineHeight: 31 },
  clueLabel: { color: palette.muted, fontFamily: bold, fontSize: 13, textAlign: 'left' },
  clueText: { color: palette.ink, fontFamily: bold, textAlign: 'left' },
  rtlText: { textAlign: 'right' },
  gridScroll: { width: '100%' },
  gridContent: { flexGrow: 1, justifyContent: 'center' },
  grid: { gap: cellGap, padding: framePadding, backgroundColor: palette.primaryDark, borderRadius: 12 },
  gridRow: { flexDirection: 'row', gap: cellGap },
  cell: {
    alignItems: 'center', justifyContent: 'center', borderRadius: 3,
    backgroundColor: palette.surface, borderWidth: 2, borderColor: 'transparent',
  },
  clueCell: { backgroundColor: palette.mint },
  selectedCell: { borderColor: palette.primary, backgroundColor: palette.mintStrong },
  incorrectCell: { borderColor: palette.error, backgroundColor: palette.errorSurface },
  cellNumber: { position: 'absolute', top: -1, start: 1, color: palette.muted, fontFamily: bold, fontSize: 9 },
  letter: { color: palette.ink, fontFamily: bold, fontSize: 21, lineHeight: 25, marginTop: 4 },
  smallLetter: { fontSize: 16, lineHeight: 19 },
  incorrectMark: { position: 'absolute', top: -1, end: 1, color: palette.error, fontFamily: bold, fontSize: 11 },
  feedback: { alignItems: 'center', gap: 4 },
  progress: { color: palette.muted, fontFamily: bold, textAlign: 'center', fontSize: 13 },
  message: { ...gameStyles.paragraph, color: palette.primary, fontFamily: bold, textAlign: 'center' },
  error: { color: palette.error },
  keyboard: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  key: { width: '9.5%', minWidth: 0, borderRadius: 9 },
  deleteKey: { width: '15%', backgroundColor: palette.mint },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { width: 'auto', flexBasis: '46%', flexGrow: 1, gap: 6 },
  clueGroup: { marginBottom: 14, gap: 7 },
  groupTitle: { fontSize: 18, textAlign: 'left' },
  clueButton: { justifyContent: 'flex-start', paddingHorizontal: 10 },
  clueOption: { flexShrink: 1, fontSize: 16 },
});
