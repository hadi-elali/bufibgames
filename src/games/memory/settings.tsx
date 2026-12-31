import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useGameTranslation, type Language } from '@/game/i18n';
import { LanguageOptions } from '@/game/language-options';
import { Sheet } from '@/game/sheet';
import { bold, Button, ink, styles as gameStyles } from '@/game/ui';

import { fullMemorySize, memoryRoundSize, shortMemorySize, type MemorySize } from './round';

export type MemoryOptions = { language: Language; size: MemorySize; sound: boolean };

export function MemorySizeOptions({ size, pairCount, onSelect, silent }: {
  size: MemorySize;
  pairCount: number;
  onSelect: (size: MemorySize) => void;
  silent?: boolean;
}) {
  const { language, t } = useGameTranslation();
  if (pairCount <= shortMemorySize) return null;
  const numbers = new Intl.NumberFormat(language);
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>{t('memoryDeck')}</Text>
      <View style={styles.options}>
        <Button label={t('memoryShort', { count: numbers.format(shortMemorySize) })} variant="secondary"
          style={styles.option} selected={size === shortMemorySize} silent={silent} onPress={() => onSelect(shortMemorySize)} />
        <Button label={t('memoryFull', { count: numbers.format(pairCount) })} variant="secondary"
          style={styles.option} selected={size === fullMemorySize} silent={silent} onPress={() => onSelect(fullMemorySize)} />
      </View>
    </View>
  );
}

export function MemorySettings({ initial, pairCount, roundSize, onClose, onSave }: {
  initial: MemoryOptions;
  pairCount: number;
  roundSize?: number;
  onClose: () => void;
  onSave: (options: MemoryOptions) => void;
}) {
  const { t } = useGameTranslation();
  const [values, setValues] = useState(initial);
  const { language, size, sound } = values;

  return (
    <Sheet title={t('settings')} onClose={onClose}
      footer={<Button label={t('apply')} icon="check" silent={!sound} onPress={() => onSave(values)} />}>
      <View style={styles.sections}>
        <LanguageOptions selected={language} silent={!sound}
          onSelect={code => setValues(current => ({ ...current, language: code }))} />
        {pairCount > shortMemorySize && (
          <View style={styles.section}>
            <MemorySizeOptions size={size} pairCount={pairCount} silent={!sound}
              onSelect={next => setValues(current => ({ ...current, size: next }))} />
            {roundSize !== undefined && roundSize !== memoryRoundSize(size, pairCount) && (
              <Text aria-live="polite" accessibilityLiveRegion="polite" style={gameStyles.paragraph}>{t('memoryDeckNext')}</Text>
            )}
          </View>
        )}
        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.title}>{t('sound')}</Text>
          <View style={styles.options}>
            <Button label={t('soundOn')} icon="speaker" variant="secondary" style={styles.option}
              selected={sound} silent={!sound} onPress={() => setValues(current => ({ ...current, sound: true }))} />
            <Button label={t('soundOff')} icon="mute" variant="secondary" style={styles.option}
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
  title: { color: ink, fontFamily: bold, fontSize: 17, lineHeight: 22 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { width: 'auto', flexBasis: '46%', flexGrow: 1 },
});
