import { StyleSheet, Text, View } from 'react-native';

import { isLanguage, languages, useGameTranslation, type Language } from './i18n';
import { bold, Button, ink } from './ui';

export function LanguageOptions({ selected, onSelect, silent }: {
  selected: Language; onSelect: (language: Language) => void; silent?: boolean;
}) {
  const { t } = useGameTranslation();

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>{t('language')}</Text>
      <View style={styles.options}>
        {Object.keys(languages).filter(isLanguage).map(code => (
          <View key={code} style={styles.option}>
            <Button variant="secondary" label={languages[code]} selected={selected === code}
              silent={silent} onPress={() => onSelect(code)} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  title: { color: ink, fontFamily: bold, fontSize: 17, lineHeight: 22 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { flexBasis: '46%', flexGrow: 1 },
});
