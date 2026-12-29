import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { levelLabels, useGameTranslation, type Language } from '@/game/i18n';
import { LanguageOptions } from '@/game/language-options';
import { Sheet } from '@/game/sheet';
import { bold, Button, ink, styles as gameStyles } from '@/game/ui';

import { allCrosswordLevels, crosswordLevels, type CrosswordLevel } from './round';

type Options = { language: Language; level: CrosswordLevel; sound: boolean };

export function CrosswordSettings({ initial, inRound, onClose, onSave }: {
  initial: Options;
  inRound: boolean;
  onClose: () => void;
  onSave: (options: Options) => void;
}) {
  const { t } = useGameTranslation();
  const [values, setValues] = useState(initial);
  const { language, level, sound } = values;

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" silent={!sound} onPress={() => onSave(values)} />}>
      <View style={styles.sections}>
        <View style={styles.section}>
          <LanguageOptions selected={language} silent={!sound}
            onSelect={code => setValues(current => ({ ...current, language: code }))} />
          {inRound && language !== initial.language &&
            <Text aria-live="polite" accessibilityLiveRegion="polite" style={gameStyles.paragraph}>
              {t('crosswordLanguageChange')}
            </Text>}
        </View>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.title}>{t('difficulty')}</Text>
          <View style={styles.options}>
            {crosswordLevels.map(value => (
              <Button key={value} variant="secondary" style={styles.option} selected={value === level} silent={!sound}
                label={t(value === allCrosswordLevels ? 'crosswordAllLevels' : levelLabels[value])}
                onPress={() => setValues(current => ({ ...current, level: value }))} />
            ))}
          </View>
        </View>
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.title}>{t('sound')}</Text>
          <View style={styles.options}>
            <Button variant="secondary" style={styles.option} label={t('soundOn')} icon="speaker"
              selected={sound} silent={!sound} onPress={() => setValues(current => ({ ...current, sound: true }))} />
            <Button variant="secondary" style={styles.option} label={t('soundOff')} icon="mute"
              selected={!sound} silent onPress={() => setValues(current => ({ ...current, sound: false }))} />
          </View>
        </View>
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
});
