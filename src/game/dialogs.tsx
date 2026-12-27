import { useId, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';

import { allThemes, cleanWords, customIndex, minuteOptions, normalizeEntry, pool, type Config } from './game';
import { isLanguage, languages, levelLabels, useGameTranslation, type Language } from './i18n';
import { Icon, Picture, type PictureName } from './icons';
import { bold, Board, Button, ink, muted, regular, styles, useClickSound } from './ui';
import { sets, type WordLists } from './words';

export type DialogName = 'rules' | 'settings' | 'themes' | 'level' | 'minutes' | 'names' | 'menu';
type Settings = Pick<Config, 'categoryHint' | 'ballot' | 'lastChance'>;

type DialogProps = {
  onClose: () => void;
  dialog: DialogName;
  config: Config;
  names: string[];
  wordLists: WordLists;
  onSave: (config: Partial<Config>, language?: Language) => void;
  onDeal: (names: string[]) => void;
  onResolve: () => void;
  onQuit: () => void;
};

function Sheet({ title, children, footer, onClose }: {
  title: string; children: ReactNode; footer?: ReactNode; onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { direction, rtl, t, webLocale } = useGameTranslation();
  const compact = width <= 520;
  const titleId = useId();
  const webTitle = Platform.OS === 'web' ? { 'aria-labelledby': titleId } : {};
  return (
    <Modal {...webTitle} visible transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={local.modal} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} importantForAccessibility="no" />
        <View {...webLocale} accessibilityViewIsModal style={{
          width: Math.min(464, width - 28), maxHeight: Math.max(180, height - insets.top - insets.bottom - 26),
          direction, flexShrink: 1,
        }}>
          <Board radius={compact ? 25 : 32} border={compact ? 3 : 4} style={compact ? local.sheetCompact : local.sheet}>
            <View style={local.modalHead}>
              <Text nativeID={titleId} accessibilityRole="header"
                style={[styles.heading, local.modalTitle, rtl && local.alignRight, !compact && local.wideTitle]}>{title}</Text>
              <Button variant="close" label={t('close')} icon="close" iconOnly iconSize={19} onPress={onClose} />
            </View>
            <ScrollView style={[local.modalBody, compact && local.compactBody]} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
            {footer && <View style={local.footer}>{footer}</View>}
          </Board>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Rules({ config, onClose }: Pick<DialogProps, 'config' | 'onClose'>) {
  const { t } = useGameTranslation();
  const lines: { title: string; copy: string; picture: PictureName }[] = [
    { title: t('rulePhone'), copy: t('rulePhoneCopy'), picture: 'players' },
    { title: t('ruleWord'), copy: t('ruleWordCopy') + (config.categoryHint ? ' ' + t('ruleCategoryCopy') : ''), picture: 'spies' },
    { title: t('ruleClues'), copy: t('ruleCluesCopy'), picture: 'cards' },
    { title: t('ruleVote'), copy: t(config.ballot ? 'ruleBallotCopy' : 'ruleVoteCopy') + ' ' + t('ruleEliminationCopy'), picture: 'level' },
    { title: t('ruleWin'), copy: t('ruleWinCopy') + (config.lastChance ? ' ' + t('ruleLastChanceCopy') : ''), picture: 'trophy' },
  ];
  return (
    <Sheet title={t('rules')} onClose={onClose} footer={<Button label={t('understood')} icon="check" onPress={onClose} />}>
      <View style={local.instructions}>
        {lines.map(({ title, copy, picture }) => (
          <View key={title} style={local.rule}>
            <Picture name={picture} size={32} />
            <View style={local.expand}>
              <Text style={local.sectionTitle}>{title}</Text>
              <Text style={styles.paragraph}>{copy}</Text>
            </View>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

function SettingsDialog({ config, onClose, onSave }: Pick<DialogProps, 'config' | 'onClose' | 'onSave'>) {
  const { language, t } = useGameTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [values, setValues] = useState<Settings>({
    categoryHint: config.categoryHint, ballot: config.ballot, lastChance: config.lastChance,
  });
  const click = useClickSound();
  const options = [
    { field: 'categoryHint', copy: 'categoryHintCopy' },
    { field: 'ballot', copy: 'ballotCopy' },
    { field: 'lastChance', copy: 'lastChanceCopy' },
  ] as const;

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" onPress={() => onSave(values, selectedLanguage)} />}>
      <Text accessibilityRole="header" style={local.sectionTitle}>{t('language')}</Text>
      <View style={local.languageOptions}>
        {Object.keys(languages).filter(isLanguage).map(code => (
          <View key={code} style={local.languageOption}>
            <Button variant="secondary" label={languages[code]} selected={selectedLanguage === code}
              onPress={() => setSelectedLanguage(code)} />
          </View>
        ))}
      </View>
      {options.map(({ field, copy }) => {
        function toggle() {
          click();
          setValues(current => ({ ...current, [field]: !current[field] }));
        }
        return (
          <Pressable key={field} accessibilityRole="switch" accessibilityState={{ checked: values[field] }}
            aria-checked={values[field]} accessibilityLabel={t(field)} accessibilityHint={t(copy)}
            style={local.switchRow} onPress={toggle}
            onKeyDown={Platform.OS === 'web' ? event => {
              const { key, repeat } = event.nativeEvent;
              if (key !== ' ') return;
              event.preventDefault();
              if (!repeat) toggle();
            } : undefined}>
            <View style={local.expand}>
              <Text style={local.sectionTitle}>{t(field)}</Text>
              <Text style={local.small}>{t(copy)}</Text>
            </View>
            <View style={[local.toggle, values[field] && local.activeToggle]}>
              <View style={local.knob} />
            </View>
          </Pressable>
        );
      })}
    </Sheet>
  );
}

function Tick({ selected, square = false }: { selected: boolean; square?: boolean }) {
  return (
    <View style={[local.tick, square && local.square, selected && local.checked]}>
      {selected && <Icon name="check" size={16} color={palette.white} />}
    </View>
  );
}

function Picker({ dialog, config, onClose, onSave }: Pick<DialogProps, 'config' | 'onClose' | 'onSave'> & {
  dialog: 'level' | 'minutes';
}) {
  const { t } = useGameTranslation();
  const difficulty = dialog === 'level';
  const hints = ['levelEasyHint', 'levelMediumHint', 'levelHardHint', 'levelMixedHint'] as const;
  return (
    <Sheet title={t(difficulty ? 'difficulty' : 'timer')} onClose={onClose}>
      {!difficulty && <Text style={[styles.paragraph, local.intro]}>{t('timerHint')}</Text>}
      <View style={local.options}>
        {(difficulty ? [3, 0, 1, 2] : minuteOptions).map(value => {
          const label = difficulty ? t(levelLabels[value]) : value === 0 ? t('noTimer') : t('minutes', { count: value });
          const selected = config[dialog] === value;
          return (
            <Button key={value} variant="option" label={label} selected={selected} onPress={() => onSave({ [dialog]: value })}>
              <View style={local.expand}>
                <Text style={local.optionLabel}>{label}</Text>
                {difficulty && <Text style={local.small}>{t(hints[value])}</Text>}
              </View>
              <Tick selected={selected} />
            </Button>
          );
        })}
      </View>
    </Sheet>
  );
}

function Themes({ config, wordLists, onClose, onSave }: Pick<DialogProps, 'config' | 'wordLists' | 'onClose' | 'onSave'>) {
  const { rtl, t, webLocale } = useGameTranslation();
  const [themes, setThemes] = useState(config.themes);
  const [words, setWords] = useState(config.custom.join('\n'));
  const custom = cleanWords(words);
  const mine = themes.includes(customIndex);
  const all = allThemes.every(id => themes.includes(id));
  const error = !themes.length ? t('themeRequired') :
    mine && custom.length < 2 ? t('customMinimum') :
    mine && custom.some(word => word.length > 54) ? t('customMaximum') : '';
  const count = pool({ ...config, themes, custom }, wordLists).length;
  const items = [...sets.map(({ labelKey, icon }) => ({ label: t(labelKey), icon })),
    { label: t('themeCustom'), icon: 'edit' as const }];

  function selectAll() {
    setThemes(all ? [] : [...allThemes, ...(mine ? [customIndex] : [])]);
  }

  return (
    <Sheet title={t('themes')} onClose={onClose} footer={
      <>
        {!!error && <Text accessibilityRole="alert" style={local.error}>{error}</Text>}
        <Button label={t('apply')} icon="check" disabled={!!error} onPress={() => onSave({ themes, custom })} />
      </>
    }>
      <View style={local.allRow}>
        <Text accessibilityLiveRegion="polite" style={local.small}>{t('wordCount', { count })}</Text>
        <Button variant="link" label={t(all ? 'deselectAll' : 'selectAll')} onPress={selectAll} />
      </View>
      <View style={local.options}>
        {items.map(({ label, icon }, id) => {
          const selected = themes.includes(id);
          return (
            <Button key={label} variant="option" label={label} selected={selected} style={local.theme}
              onPress={() => setThemes(selected ? themes.filter(item => item !== id) : [...themes, id])}>
              <Icon name={icon} color={palette.primary} size={21} />
              <Text style={[local.optionLabel, local.expand]}>{label}</Text>
              <Tick selected={selected} square />
            </Button>
          );
        })}
      </View>
      {mine && (
        <View style={local.own}>
          <Text style={local.small}>{t('customHint')}</Text>
          <TextInput {...webLocale} value={words} onChangeText={setWords} maxLength={4000} multiline
            accessibilityLabel={t('themeCustom')} placeholder={t('customExample')}
            placeholderTextColor={muted} style={[local.input, local.textarea, rtl && local.alignRight]} />
          <Text style={local.small}>{t(Platform.OS === 'web' ? 'customStorageWeb' : 'customStorageNative')}</Text>
        </View>
      )}
    </Sheet>
  );
}

function Names({ config, names, onClose, onDeal }: Pick<DialogProps, 'config' | 'names' | 'onClose' | 'onDeal'>) {
  const { language, rtl, t, webLocale } = useGameTranslation();
  const [draft, setDraft] = useState(() => Array.from({ length: config.players }, (_, index) => names[index] ?? ''));
  const [error, setError] = useState('');
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const { width } = useWindowDimensions();

  function submit() {
    const next = draft.map(normalizeEntry);
    const canonical = next.map((name, index) => (name || t('playerName', { number: index + 1 })).toLocaleLowerCase(language));
    const duplicate = canonical.findIndex((value, index) => canonical.indexOf(value) !== index);
    if (duplicate >= 0) {
      setError(t('namesDuplicate'));
      inputRefs.current[duplicate]?.focus();
      return;
    }
    onDeal(next);
  }

  return (
    <Sheet title={t('namesTitle')} onClose={onClose} footer={
      <>
        {!!error && <Text accessibilityRole="alert" style={local.error}>{error}</Text>}
        <Button label={t('deal')} onPress={submit} />
      </>
    }>
      <Text style={[styles.paragraph, local.intro]}>{t('namesHint')}</Text>
      <View style={local.names}>
        {draft.map((name, id) => (
          <View key={id} style={[local.field, width <= 365 && local.fullField]}>
            <TextInput {...webLocale} ref={ref => { inputRefs.current[id] = ref; }}
              accessibilityLabel={t('playerNameLabel', { number: id + 1 })}
              value={name} onChangeText={next => {
                setDraft(current => current.map((item, index) => index === id ? next : item));
                setError('');
              }}
              placeholder={t('playerName', { number: id + 1 })} placeholderTextColor={muted}
              autoComplete="off" autoCorrect={false} maxLength={20}
              returnKeyType={id === draft.length - 1 ? 'done' : 'next'} submitBehavior="submit"
              onSubmitEditing={() => {
                if (id === draft.length - 1) inputRefs.current[id]?.blur();
                else inputRefs.current[id + 1]?.focus();
              }}
              style={[local.input, local.nameInput, rtl && local.alignRight]}
            />
            <View pointerEvents="none" style={local.nameNumber}><Text style={local.nameNumberText}>{id + 1}</Text></View>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

export function GameDialog(props: DialogProps) {
  const { t } = useGameTranslation();
  switch (props.dialog) {
    case 'rules': return <Rules {...props} />;
    case 'settings': return <SettingsDialog {...props} />;
    case 'themes': return <Themes {...props} />;
    case 'level': case 'minutes': return <Picker {...props} dialog={props.dialog} />;
    case 'names': return <Names {...props} />;
    case 'menu': return (
      <Sheet title={t('menu')} onClose={props.onClose} footer={
        <>
          <Button label={t('keepPlaying')} icon="play" onPress={props.onClose} />
          <Button variant="secondary" label={t('endRound')} onPress={props.onResolve} />
          <Button variant="link" label={t('home')} textStyle={local.danger} onPress={props.onQuit} />
        </>
      }>
        <Text style={styles.paragraph}>{t('menuHint')}</Text>
      </Sheet>
    );
  }
}

const local = StyleSheet.create({
  modal: { flex: 1, backgroundColor: '#153B365C', alignItems: 'center', justifyContent: 'center', paddingVertical: 13 },
  sheet: { paddingTop: 23, paddingHorizontal: 24, paddingBottom: 28, flexShrink: 1 },
  sheetCompact: { paddingTop: 17, paddingHorizontal: 18, paddingBottom: 22, flexShrink: 1 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  modalTitle: { textAlign: 'left', flexShrink: 1 },
  alignRight: { textAlign: 'right' },
  wideTitle: { fontSize: 26 },
  modalBody: { flexGrow: 0, flexShrink: 1, marginTop: 12, marginHorizontal: -8, paddingHorizontal: 8, paddingVertical: 4 },
  compactBody: { marginTop: 8 },
  footer: { marginTop: 15, gap: 11 },
  expand: { flex: 1 },
  instructions: { gap: 17 },
  rule: { flexDirection: 'row', gap: 12 },
  sectionTitle: { color: ink, fontFamily: bold, fontSize: 17, lineHeight: 22, marginBottom: 3 },
  small: { color: muted, fontFamily: regular, fontSize: 14.7, lineHeight: 20 },
  switchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 15,
    borderTopWidth: 1.5, borderColor: palette.border,
  },
  languageOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 5, marginBottom: 15 },
  languageOption: { flexBasis: '46%', flexGrow: 1 },
  toggle: { width: 50, height: 29, borderRadius: 24, justifyContent: 'center', paddingHorizontal: 4, backgroundColor: palette.border },
  activeToggle: { backgroundColor: palette.primary, alignItems: 'flex-end' },
  knob: { width: 21, height: 21, borderRadius: 11, backgroundColor: palette.white, boxShadow: '0px 1px 3px #153B3644' },
  intro: { marginBottom: 16 },
  options: { gap: 8 },
  optionLabel: { fontFamily: bold, fontSize: 17, color: ink, letterSpacing: -.12 },
  tick: { width: 23, height: 23, borderWidth: 2, borderRadius: 12, borderColor: palette.border, backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center' },
  square: { borderRadius: 7 },
  checked: { borderColor: palette.primary, backgroundColor: palette.primary },
  theme: { minHeight: 50, justifyContent: 'flex-start' },
  allRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  own: { marginTop: 14, gap: 6 },
  input: { paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, color: ink, borderWidth: 2, borderColor: palette.border, borderRadius: 13, backgroundColor: palette.surface, fontFamily: regular },
  textarea: { minHeight: 84, textAlignVertical: 'top' },
  error: { color: palette.error, textAlign: 'center', fontFamily: bold, fontSize: 15 },
  names: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 7, columnGap: 7 },
  field: { width: '48.5%', position: 'relative', justifyContent: 'center' },
  fullField: { width: '100%' },
  nameInput: { paddingStart: 35, paddingEnd: 4, paddingVertical: 12, fontFamily: bold },
  nameNumber: { position: 'absolute', start: 7, width: 23, height: 23, borderRadius: 12, backgroundColor: palette.mint, alignItems: 'center', justifyContent: 'center' },
  nameNumberText: { fontFamily: bold, color: palette.primary, fontSize: 14 },
  danger: { color: palette.error },
});
