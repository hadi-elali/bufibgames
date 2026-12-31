import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { languages } from '@/game/i18n';
import { Button } from '@/game/ui';
import { sets } from '@/game/words';
import type { CatalogGame, Item } from '@/games/content';

import { adminGames, contentLanguages, difficulties, errorMessage, gameNames, itemNouns, itemTitle, listItems, newItem, saveItem } from './catalog';
import { Editor } from './editor';
import { Field, Notice, styles } from './ui';

const languageOptions = contentLanguages.map(code => ({ code, label: languages[code] }));
const categoryOptions = sets.map(({ id, label }) => ({ code: id, label }));
const pageSize = 25;

function Catalog({ game, scope, scopeLabel, onEdit }: {
  game: CatalogGame;
  scope: string;
  scopeLabel: string;
  onEdit: (editing: boolean) => void;
}) {
  const [result, setResult] = useState<{ items: Item[] } | { error: string } | null>(null);
  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [editing, setEditing] = useState<Item | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    void listItems(game, scope, request.signal).then(items => {
      if (!request.signal.aborted) setResult({ items });
    }).catch(error => {
      if (!request.signal.aborted) setResult({ error: errorMessage(error) });
    });
    return () => request.abort();
  }, [game, scope, revision]);

  function refresh() {
    setResult(null);
    setRevision(current => current + 1);
  }

  function edit(item: Item | null) {
    setEditing(item);
    setSaved(false);
    onEdit(item !== null);
  }

  const items = result && 'items' in result ? result.items : null;
  if (editing && items) {
    return (
      <Editor item={editing} scope={scope} scopeLabel={scopeLabel} onCancel={() => edit(null)}
        onSave={async item => {
          const next = await saveItem(item, scope, items);
          setResult({ items: next });
          edit(null);
          setSaved(true);
        }} />
    );
  }

  const search = query.trim().toLocaleLowerCase('de');
  const matches = items?.filter(item => {
    const keywords = item.game === 'shia-imposter' ? item.translations.map(row => row.word).join(' ') : itemTitle(item);
    return keywords.toLocaleLowerCase('de').includes(search);
  });

  return (
    <View style={styles.panel}>
      {saved && <Notice>Änderungen gespeichert.</Notice>}
      <View style={[styles.row, local.between]}>
        <Text accessibilityRole="header" aria-level={2} style={styles.heading}>{scopeLabel}</Text>
        <Button label={`${itemNouns[game]} hinzufügen`} icon="plus" style={styles.wrapButton} disabled={!items}
          onPress={() => edit(newItem(game))} />
      </View>
      {items && (
        <Field label="Inhalte suchen" value={query} onChangeText={value => {
          setQuery(value);
          setLimit(pageSize);
        }} />
      )}
      {!result && <Notice>Inhalte werden geladen …</Notice>}
      {result && 'error' in result && (
        <>
          <Notice error>{result.error}</Notice>
          <Button label="Erneut laden" variant="secondary" onPress={refresh} />
        </>
      )}
      {matches?.length === 0 && <Text style={styles.body}>{search ? 'Keine passenden Einträge.' : 'Hier gibt es noch keine Einträge.'}</Text>}
      {matches?.slice(0, limit).map(item => (
        <Pressable key={item.id} accessibilityRole="button" onPress={() => edit(item)}
          style={({ pressed }) => [local.item, pressed && local.itemPressed]}>
          <View style={local.description}>
            <Text style={styles.label}>{itemTitle(item)}</Text>
            <Text style={styles.body}>
              {item.game === 'memory'
                ? `${item.pairs.length} ${item.pairs.length === 1 ? 'Paar' : 'Paare'}`
                : difficulties[item.difficulty]} · {item.active ? 'Aktiv' : 'Inaktiv'}
            </Text>
          </View>
          <Text style={local.action}>Bearbeiten</Text>
        </Pressable>
      ))}
      {matches && matches.length > limit && (
        <Button label={`Weitere anzeigen (${matches.length - limit})`} variant="secondary" onPress={() => setLimit(limit + pageSize)} />
      )}
    </View>
  );
}

export function Dashboard({ scrollToTop }: { scrollToTop: () => void }) {
  const [game, setGame] = useState<CatalogGame>('shia-imposter');
  const [language, setLanguage] = useState<string>('de');
  const [category, setCategory] = useState<string>(categoryOptions[0].code);
  const [isEditing, setIsEditing] = useState(false);

  const imposter = game === 'shia-imposter';
  const scope = imposter ? category : language;
  const options = imposter ? categoryOptions : languageOptions;
  const scopeLabel = options.find(option => option.code === scope)?.label ?? scope;

  return (
    <>
      {!isEditing && (
        <View style={styles.panel}>
          <View role="group" accessibilityLabel="Spiel" style={styles.row}>
            {adminGames.map(id => (
              <Button key={id} label={gameNames[id]} variant="secondary" style={styles.wrapButton}
                selected={game === id} onPress={() => setGame(id)} />
            ))}
          </View>
          <Text style={styles.label}>{imposter ? 'Kategorie' : 'Sprache'}</Text>
          <View role="group" accessibilityLabel={imposter ? 'Kategorie' : 'Sprache'} style={styles.row}>
            {options.map(({ code, label }) => (
              <Button key={code} label={label} variant="option" style={styles.wrapButton}
                selected={code === scope} onPress={() => imposter ? setCategory(code) : setLanguage(code)} />
            ))}
          </View>
        </View>
      )}
      <Catalog key={`${game}:${scope}`} game={game} scope={scope} scopeLabel={isEditing ? `${gameNames[game]} · ${scopeLabel}` : scopeLabel}
        onEdit={editing => {
          setIsEditing(editing);
          scrollToTop();
        }} />
    </>
  );
}

const local = StyleSheet.create({
  between: { justifyContent: 'space-between' },
  item: {
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border, paddingVertical: 11,
    minHeight: 55, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  },
  itemPressed: { backgroundColor: palette.mint },
  description: { flex: 1, gap: 2 },
  action: { fontWeight: '700', color: palette.primary },
});
