import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { levelLabels, useGameTranslation, type Language } from '@/game/i18n';
import { Picture } from '@/game/icons';
import { LanguageOptions } from '@/game/language-options';
import { Sheet } from '@/game/sheet';
import { bold, Button, ink, styles as gameStyles } from '@/game/ui';

import { hangmanLevels, maxMissLimit, minMissLimit, type HangmanLevel } from './round';

export type HangmanOptions = { level: HangmanLevel; missLimit: number; sound: boolean };

type OptionsProps = {
  values: HangmanOptions;
  onChange: (update: (current: HangmanOptions) => HangmanOptions) => void;
};

function HangmanFields({ values, onChange, inRound = false }: OptionsProps & { inRound?: boolean }) {
  const { t } = useGameTranslation();
  const { level, missLimit, sound } = values;

  return (
    <View style={styles.sections}>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>{t('difficulty')}</Text>
        <View style={styles.options}>
          {hangmanLevels.map(value => (
            <Button key={value} variant="secondary" style={styles.option} label={t(levelLabels[value])}
              selected={value === level} silent={!sound} onPress={() => onChange(current => ({ ...current, level: value }))} />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>{t('hangmanMissLimit')}</Text>
        <View style={styles.stepper}>
          <Button label={t('hangmanFewerMisses')} variant="tool" icon="minus" iconOnly silent={!sound}
            disabled={missLimit <= minMissLimit}
            onPress={() => onChange(current => ({ ...current, missLimit: Math.max(minMissLimit, current.missLimit - 1) }))} />
          <Text aria-live="polite" accessibilityLiveRegion="polite" style={styles.value}>{missLimit}</Text>
          <Button label={t('hangmanMoreMisses')} variant="tool" icon="plus" iconOnly silent={!sound}
            disabled={missLimit >= maxMissLimit}
            onPress={() => onChange(current => ({ ...current, missLimit: Math.min(maxMissLimit, current.missLimit + 1) }))} />
        </View>
        {inRound && <Text style={gameStyles.paragraph}>{t('hangmanRoundSettingsHint')}</Text>}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>{t('sound')}</Text>
        <View style={styles.options}>
          <Button variant="secondary" style={styles.option} label={t('soundOn')} icon="speaker"
            selected={sound} silent={!sound} onPress={() => onChange(current => ({ ...current, sound: true }))} />
          <Button variant="secondary" style={styles.option} label={t('soundOff')} icon="mute"
            selected={!sound} silent onPress={() => onChange(current => ({ ...current, sound: false }))} />
        </View>
      </View>
    </View>
  );
}

export function HangmanSetup({ values, onChange, canStart, empty, onStart }: OptionsProps & {
  canStart: boolean; empty: boolean; onStart: () => void;
}) {
  const { t } = useGameTranslation();

  return (
    <>
      <HangmanFields values={values} onChange={onChange} />
      {empty && <Text accessibilityLiveRegion="polite" style={gameStyles.paragraph}>{t('noGameWords')}</Text>}
      <Button variant="start" label={t(canStart || empty ? 'start' : 'hangmanLoading')} icon="play"
        disabled={!canStart} silent={!values.sound} onPress={onStart} />
    </>
  );
}

export function HangmanSettings({ initial, inRound, onClose, onSave }: {
  initial: HangmanOptions; inRound: boolean; onClose: () => void;
  onSave: (values: HangmanOptions, language: Language) => void;
}) {
  const { t, language } = useGameTranslation();
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [values, setValues] = useState(initial);

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" silent={!values.sound} onPress={() => onSave(values, selectedLanguage)} />}>
      <View style={styles.sections}>
        <View style={styles.section}>
          <LanguageOptions selected={selectedLanguage} onSelect={setSelectedLanguage} silent={!values.sound} />
          {inRound && selectedLanguage !== language && <Text style={gameStyles.paragraph}>{t('hangmanLanguageRestart')}</Text>}
        </View>
        <HangmanFields values={values} onChange={setValues} inRound={inRound} />
      </View>
    </Sheet>
  );
}

export function HangmanRules({ onClose }: { onClose: () => void }) {
  const { t } = useGameTranslation();
  const sections = [
    { title: t('hangmanRuleGuess'), copy: t('hangmanRuleGuessCopy'), picture: 'cards' },
    { title: t('hangmanRuleBeads'), copy: t('hangmanRuleBeadsCopy'), picture: 'level' },
    { title: t('hangmanRuleResult'), copy: t('hangmanRuleResultCopy'), picture: 'trophy' },
  ] as const;

  return (
    <Sheet title={t('rules')} onClose={onClose} footer={<Button label={t('understood')} icon="check" onPress={onClose} />}>
      <View style={styles.sections}>
        {sections.map(({ title, copy, picture }) => (
          <View key={title} style={styles.rule}>
            <Picture size={32} name={picture} />
            <View style={styles.ruleCopy}>
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              <Text style={gameStyles.paragraph}>{copy}</Text>
            </View>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 18 },
  section: { gap: 7 },
  title: { color: ink, fontFamily: bold, fontSize: 17, lineHeight: 22 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { width: 'auto', flexBasis: '46%', flexGrow: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  value: { ...gameStyles.heading, minWidth: 42, fontSize: 20 },
  rule: { flexDirection: 'row', gap: 12 },
  ruleCopy: { flex: 1, gap: 3 },
});
