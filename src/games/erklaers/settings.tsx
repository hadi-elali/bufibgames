import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { palette } from '@/constants/palette';
import { useGameTranslation, type Language } from '@/game/i18n';
import { LanguageOptions } from '@/game/language-options';
import { Sheet } from '@/game/sheet';
import { bold, Button, regular } from '@/game/ui';

import { maxRounds, minRounds, teamIds, turnTimes, type Team, type TeamNames, type TurnTime } from './round';

export function ErklaersSetup({ names, seconds, rounds, onName, onTime, onRounds }: {
  names: TeamNames;
  seconds: TurnTime;
  rounds: number;
  onName: (team: Team, name: string) => void;
  onTime: (value: TurnTime) => void;
  onRounds: (step: number) => void;
}) {
  const { direction, language, rtl, t } = useGameTranslation();
  const numbers = new Intl.NumberFormat(language);
  const align = rtl ? 'right' : 'left';

  return (
    <>
      <View style={styles.options}>
        {teamIds.map(team => {
          const number = numbers.format(team + 1);
          const label = t('erklaersTeamName', { number });
          return (
            <View key={team} style={[styles.section, styles.teamField]}>
              <Text style={[styles.label, { textAlign: align }]}>{label}</Text>
              <TextInput value={names[team]} onChangeText={value => onName(team, value)} accessibilityLabel={label}
                placeholder={t('erklaersTeam', { number })} placeholderTextColor={palette.muted}
                autoCorrect={false} returnKeyType="done" maxLength={32}
                style={[styles.input, { textAlign: align, writingDirection: direction }]} />
            </View>
          );
        })}
      </View>
      <View style={styles.section} role="group" accessibilityLabel={t('erklaersTurnTime')}>
        <Text style={[styles.label, { textAlign: align }]}>{t('erklaersTurnTime')}</Text>
        <View style={styles.options}>
          {turnTimes.map(time => (
            <Button key={time} label={t('erklaersSeconds', { count: numbers.format(time) })} variant="secondary"
              selected={seconds === time} style={styles.timeOption} onPress={() => onTime(time)} />
          ))}
        </View>
      </View>
      <View style={styles.rounds} role="group" accessibilityLabel={t('erklaersRounds')}>
        <Text style={[styles.label, { textAlign: align, flexShrink: 1 }]}>{t('erklaersRounds')}</Text>
        <View style={styles.stepper}>
          <Button label={t('erklaersFewerRounds')} variant="step" icon="minus" iconOnly style={styles.step}
            disabled={rounds <= minRounds} onPress={() => onRounds(-1)} />
          <Text style={styles.count} aria-live="polite" accessibilityLiveRegion="polite">{numbers.format(rounds)}</Text>
          <Button label={t('erklaersMoreRounds')} variant="step" icon="plus" iconOnly style={styles.step}
            disabled={rounds >= maxRounds} onPress={() => onRounds(1)} />
        </View>
      </View>
    </>
  );
}

export type ErklaersOptions = { language: Language; sound: boolean };

export function ErklaersSettings({ initial, onSave, onClose }: {
  initial: ErklaersOptions;
  onSave: (options: ErklaersOptions) => void;
  onClose: () => void;
}) {
  const { t, rtl } = useGameTranslation();
  const [values, setValues] = useState(initial);
  const { language, sound } = values;

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" silent={!sound} onPress={() => onSave(values)} />}>
      <View style={styles.settings}>
        <LanguageOptions selected={language} silent={!sound} onSelect={code => setValues(current => ({ ...current, language: code }))} />
        <View style={styles.section}>
          <Text accessibilityRole="header" style={[styles.label, { textAlign: rtl ? 'right' : 'left' }]}>{t('sound')}</Text>
          <View style={styles.options}>
            <Button label={t('soundOn')} icon="speaker" variant="secondary" style={styles.soundOption}
              selected={sound} silent={!sound} onPress={() => setValues(current => ({ ...current, sound: true }))} />
            <Button label={t('soundOff')} icon="mute" variant="secondary" style={styles.soundOption}
              selected={!sound} silent onPress={() => setValues(current => ({ ...current, sound: false }))} />
          </View>
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  settings: { gap: 18 },
  section: { gap: 7 },
  teamField: { flex: 1, minWidth: 120 },
  label: { color: palette.ink, fontFamily: bold, fontSize: 16, lineHeight: 22 },
  input: {
    minHeight: 48, borderRadius: 13, borderWidth: 2, borderColor: palette.border, backgroundColor: palette.surface,
    paddingHorizontal: 10, paddingVertical: 8, color: palette.ink, fontFamily: regular, fontSize: 16,
  },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeOption: { width: 'auto', flexGrow: 1, minWidth: 56, paddingHorizontal: 6 },
  soundOption: { width: 'auto', flexGrow: 1, flexBasis: '46%' },
  rounds: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    borderTopWidth: 1, borderColor: palette.border, paddingTop: 12,
  },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  step: { width: 44, height: 44 },
  count: { minWidth: 44, color: palette.ink, fontFamily: bold, fontSize: 22, textAlign: 'center' },
});
