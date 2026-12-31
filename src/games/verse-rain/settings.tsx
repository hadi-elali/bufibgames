import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { useGameTranslation, type Language } from '@/game/i18n';
import { LanguageOptions } from '@/game/language-options';
import { Sheet } from '@/game/sheet';
import { bold, Button } from '@/game/ui';

import { verseRainSpeeds, type VerseRainSpeed } from './round';

export type VerseRainOptions = { language: Language; speed: VerseRainSpeed; sound: boolean };
const speedLabels = { slow: 'verseRainSlow', normal: 'verseRainNormal', still: 'verseRainStill' } as const;

export function VerseRainSettings({ initial, onClose, onSave }: {
  initial: VerseRainOptions;
  onClose: () => void;
  onSave: (options: VerseRainOptions) => void;
}) {
  const { t } = useGameTranslation();
  const [values, setValues] = useState(initial);
  const { language, speed, sound } = values;

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" silent={!sound} onPress={() => onSave(values)} />}>
      <View style={styles.sections}>
        <LanguageOptions selected={language} silent={!sound}
          onSelect={code => setValues(current => ({ ...current, language: code }))} />
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.title}>{t('verseRainSpeed')}</Text>
          <View style={styles.options}>
            {verseRainSpeeds.map(option => (
              <Button key={option} variant="secondary" style={styles.option} selected={option === speed}
                label={t(speedLabels[option])} silent={!sound}
                onPress={() => setValues(current => ({ ...current, speed: option }))} />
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
  section: { gap: 8 },
  title: { color: palette.ink, fontFamily: bold, fontSize: 17 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { width: 'auto', flexGrow: 1 },
});
