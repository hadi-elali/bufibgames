import { Link } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';

export function PlayerPage({ title, children }: { title: string; children: ReactNode }) {
  const { direction, webLocale, t } = useGameTranslation();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView {...webLocale} style={[ui.screen, { direction }]} keyboardShouldPersistTaps="handled"
      contentContainerStyle={[ui.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <View style={ui.content}>
        <Link href="/" dismissTo asChild>
          <Pressable accessibilityRole="link" style={ui.back}>
            <Text style={ui.linkText}>{t('allGames')}</Text>
          </Pressable>
        </Link>
        <Text accessibilityRole="header" aria-level={1} style={ui.heading}>{title}</Text>
        <View style={ui.panel}>{children}</View>
      </View>
    </ScrollView>
  );
}

export function PlayerField({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={ui.field}>
      <Text style={ui.label}>{label}</Text>
      <TextInput accessibilityLabel={label} {...props} style={ui.input} />
    </View>
  );
}

export function PlayerNotice({ children }: { children: ReactNode }) {
  return <Text accessibilityLiveRegion="polite" role="status" style={ui.note}>{children}</Text>;
}

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.canvas },
  scroll: { alignItems: 'center', paddingHorizontal: 16 },
  content: { width: '100%', maxWidth: 620, gap: 14 },
  back: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  linkText: { color: palette.primary, fontSize: 16, fontWeight: '700' },
  heading: { color: palette.ink, fontSize: 36, fontWeight: '800', textAlign: 'auto' },
  subheading: { color: palette.ink, fontSize: 23, fontWeight: '800', textAlign: 'auto' },
  panel: {
    gap: 14, padding: 18, borderRadius: 22, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  field: { gap: 6 },
  label: { color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'auto' },
  note: { color: palette.muted, fontSize: 16, lineHeight: 23, textAlign: 'auto' },
  input: {
    minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: palette.border,
    paddingHorizontal: 12, color: palette.ink, backgroundColor: palette.canvas, fontSize: 17, textAlign: 'auto',
  },
  earned: {
    alignSelf: 'flex-start', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 16,
    backgroundColor: palette.gold, color: palette.ink, fontWeight: '800', fontSize: 20,
  },
});
