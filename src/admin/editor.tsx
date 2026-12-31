import { useRef, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { languages, type Language } from '@/game/i18n';
import { Button } from '@/game/ui';
import type { Entry, Item, MemoryItem, MemoryPair, PuzzleItem } from '@/games/content';
import { puzzleFromItem } from '@/games/crossword/catalog';

import { blankEntry, contentLanguages, difficulties, errorMessage, itemNouns } from './catalog';
import { Field, Notice, styles } from './ui';

function CrosswordFields({ draft, language, disabled, update }: {
  draft: PuzzleItem;
  language: Language;
  disabled: boolean;
  update: (next: PuzzleItem) => void;
}) {
  const preview = puzzleFromItem(draft, language);
  const rtl = language === 'ar' || language === 'fa';

  function changeEntry(index: number, patch: Partial<Entry>) {
    update({ ...draft, entries: draft.entries.map((entry, current) => current === index ? { ...entry, ...patch } : entry) });
  }

  return (
    <>
      <Field label="Rätseltitel" value={draft.title} onChangeText={title => update({ ...draft, title })}
        editable={!disabled} maxLength={100} accessibilityLanguage={language} multilingual />
      <Text style={styles.heading}>Hinweise und Lösungen</Text>
      <Text style={styles.body}>
        Zeilen und Spalten beginnen bei 1. {rtl ? 'Spalte 1 liegt rechts. ' : ''}Schreibe Lösungen ohne Leerzeichen.
      </Text>
      {draft.entries.map((entry, index) => (
        <View key={index} style={local.entry}>
          <View style={[styles.row, local.entryHeader]}>
            <Text style={styles.label}>Hinweis {index + 1}</Text>
            <Button label="Entfernen" variant="link" style={styles.wrapButton} disabled={disabled}
              onPress={() => update({ ...draft, entries: draft.entries.filter((_, current) => current !== index) })} />
          </View>
          <Field label="Hinweistext" value={entry.clue} onChangeText={clue => changeEntry(index, { clue })}
            editable={!disabled} maxLength={500} accessibilityLanguage={language} multilingual multiline />
          <Field label="Lösung" value={entry.solution} onChangeText={solution => changeEntry(index, { solution })}
            editable={!disabled} maxLength={64} accessibilityLanguage={language} multilingual />
          <View style={styles.row}>
            <View style={local.coordinate}>
              <Field label="Zeile" value={entry.row} onChangeText={row => changeEntry(index, { row })}
                editable={!disabled} inputMode="numeric" maxLength={5} />
            </View>
            <View style={local.coordinate}>
              <Field label="Spalte" value={entry.column} onChangeText={column => changeEntry(index, { column })}
                editable={!disabled} inputMode="numeric" maxLength={5} />
            </View>
          </View>
          <View style={styles.row}>
            {([['across', 'Waagerecht'], ['down', 'Senkrecht']] as const).map(([direction, label]) => (
              <Button key={direction} label={label} variant="secondary" style={styles.wrapButton}
                disabled={disabled} selected={entry.direction === direction} onPress={() => changeEntry(index, { direction })} />
            ))}
          </View>
        </View>
      ))}
      <Button label="Hinweis hinzufügen" icon="plus" variant="secondary" disabled={disabled}
        onPress={() => update({ ...draft, entries: [...draft.entries, blankEntry] })} />
      {preview && (
        <View style={styles.group}>
          <Text style={styles.heading}>Rastervorschau</Text>
          <View accessibilityLabel={`Raster mit ${preview.grid.length} Zeilen und ${preview.grid[0].length} Spalten`}
            style={[local.grid, { direction: rtl ? 'rtl' : 'ltr' }]}>
            {preview.grid.map((row, y) => (
              <View key={y} style={local.gridRow}>
                {row.map((cell, x) => (
                  <View key={x} style={[local.cell, { width: `${100 / row.length}%` }, cell && local.filledCell]}>
                    {cell && <Text style={local.solution}>{cell.solution}</Text>}
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      )}
    </>
  );
}

function MemoryFields({ draft, language, disabled, update }: {
  draft: MemoryItem;
  language: Language;
  disabled: boolean;
  update: (next: MemoryItem) => void;
}) {
  function changePair(id: number, patch: Partial<MemoryPair>) {
    update({ ...draft, pairs: draft.pairs.map(pair => pair.id === id ? { ...pair, ...patch } : pair) });
  }

  function addPair() {
    const id = Math.max(0, ...draft.pairs.map(pair => pair.id)) + 1;
    update({ ...draft, pairs: [...draft.pairs, { id, first: '', second: '' }] });
  }

  return (
    <>
      <Field label="Deckname" value={draft.title} onChangeText={title => update({ ...draft, title })}
        editable={!disabled} maxLength={100} accessibilityLanguage={language} multilingual />
      <Text accessibilityRole="header" style={styles.heading}>Kartenpaare</Text>
      {draft.pairs.map((pair, index) => (
        <View key={pair.id} role="group" accessibilityLabel={`Paar ${index + 1}`} style={local.entry}>
          <View style={[styles.row, local.entryHeader]}>
            <Text style={styles.label}>Paar {index + 1}</Text>
            <Button label={`Paar ${index + 1} entfernen`} variant="link" style={styles.wrapButton} disabled={disabled}
              onPress={() => update({ ...draft, pairs: draft.pairs.filter(current => current.id !== pair.id) })} />
          </View>
          <View style={styles.row}>
            <View style={local.cardField}>
              <Field label="Karte 1" value={pair.first} onChangeText={first => changePair(pair.id, { first })}
                editable={!disabled} maxLength={160} accessibilityLanguage={language} multilingual />
            </View>
            <View style={local.cardField}>
              <Field label="Karte 2" value={pair.second} onChangeText={second => changePair(pair.id, { second })}
                editable={!disabled} maxLength={160} accessibilityLanguage={language} multilingual />
            </View>
          </View>
        </View>
      ))}
      <Button label="Kartenpaar hinzufügen" icon="plus" variant="secondary" disabled={disabled} onPress={addPair} />
    </>
  );
}

export function Editor({ item, scope, scopeLabel, onCancel, onSave }: {
  item: Item;
  scope: string;
  scopeLabel: string;
  onCancel: () => void;
  onSave: (item: Item) => Promise<void>;
}) {
  const [draft, setDraft] = useState(item);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const language = scope as Language;

  async function save() {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError('');
    try {
      await onSave(draft);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={styles.panel}>
      <Text accessibilityRole="header" aria-level={2} style={styles.heading}>
        {itemNouns[item.game]} {item.id ? 'bearbeiten' : 'anlegen'}
      </Text>
      <Text style={styles.body}>{scopeLabel}</Text>
      {draft.game !== 'memory' && (
        <View style={styles.group}>
          <Text style={styles.label}>Schwierigkeit</Text>
          <View style={styles.row}>
            {difficulties.map((label, difficulty) => (
              <Button key={label} label={label} variant="secondary" style={styles.wrapButton} disabled={busy}
                selected={draft.difficulty === difficulty} onPress={() => setDraft({ ...draft, difficulty })} />
            ))}
          </View>
        </View>
      )}
      {draft.game === 'shia-imposter' && contentLanguages.map(code => {
        const translation = draft.translations.find(row => row.language_code === code);
        const update = (patch: { word?: string; hint?: string }) => setDraft({
          ...draft, translations: [
            ...draft.translations.filter(row => row.language_code !== code),
            { language_code: code, word: translation?.word ?? '', hint: translation?.hint ?? null, ...patch },
          ],
        });

        return (
          <View key={code} style={local.entry}>
            <Text style={styles.label}>{languages[code]}</Text>
            <Field label={code === 'de' ? 'Begriff (Pflichtfeld)' : 'Übersetzung'} value={translation?.word ?? ''}
              onChangeText={word => update({ word })} editable={!busy} maxLength={160} accessibilityLanguage={code} multilingual />
            <Field label="Imposter-Tipp (optional)" value={translation?.hint ?? ''} onChangeText={hint => update({ hint })}
              editable={!busy} maxLength={300} accessibilityLanguage={code} multilingual />
          </View>
        );
      })}
      {draft.game === 'hangman' && (
        <Field label="Spielwort" value={draft.word} onChangeText={word => setDraft({ ...draft, word })}
          editable={!busy} maxLength={64} accessibilityLanguage={language} multilingual />
      )}
      {draft.game === 'crossword' && <CrosswordFields draft={draft} language={language} disabled={busy} update={setDraft} />}
      {draft.game === 'memory' && <MemoryFields draft={draft} language={language} disabled={busy} update={setDraft} />}
      <View style={[styles.row, local.entryHeader]}>
        <Text style={styles.label}>Im Spiel aktiv</Text>
        <Switch accessibilityLabel="Im Spiel aktiv" disabled={busy} value={draft.active}
          trackColor={{ true: palette.primary, false: palette.border }} onValueChange={active => setDraft({ ...draft, active })} />
      </View>
      {error ? <Notice error>{error}</Notice> : null}
      <View style={styles.row}>
        <Button label={busy ? 'Speichert …' : 'Speichern'} icon="check" style={styles.wrapButton} disabled={busy} onPress={() => void save()} />
        <Button label="Abbrechen" variant="secondary" style={styles.wrapButton} disabled={busy} onPress={onCancel} />
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  entry: { borderWidth: 1, borderColor: palette.border, borderRadius: 14, padding: 12, gap: 10 },
  entryHeader: { justifyContent: 'space-between' },
  coordinate: { flex: 1, minWidth: 85 },
  cardField: { flexBasis: '45%', flexGrow: 1, minWidth: 160 },
  grid: { width: '100%', maxWidth: 410, padding: 5, backgroundColor: palette.ink, borderRadius: 6 },
  gridRow: { flexDirection: 'row' },
  cell: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  filledCell: { backgroundColor: palette.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: palette.ink },
  solution: { color: palette.ink, fontWeight: '700' },
});
