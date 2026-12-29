import { Platform, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { palette } from '@/constants/palette';

export function Field({ label, multilingual, ...props }: TextInputProps & { label: string; multilingual?: boolean }) {
  // Native platforms use writingDirection. Web inherits direction from the field's dir attribute.
  const rtl = multilingual && (props.value === '' ? props.accessibilityLanguage === 'ar' || props.accessibilityLanguage === 'fa'
    : /^[\s\p{P}\p{N}]*[\u0600-\u06FF]/u.test(props.value ?? ''));
  const webDirection = Platform.OS === 'web' && multilingual ? { dir: rtl ? 'rtl' as const : 'ltr' as const } : {};
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput {...props} {...webDirection} accessibilityLabel={label} placeholderTextColor={palette.muted}
        style={[styles.input, props.multiline && styles.multiline, rtl && styles.rtlInput]} />
    </View>
  );
}

export function Notice({ children, error = false }: { children: string; error?: boolean }) {
  return (
    <Text role={error ? 'alert' : 'status'} accessibilityLiveRegion={error ? 'assertive' : 'polite'}
      style={[styles.notice, error && styles.error]}>
      {children}
    </Text>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  panel: { padding: 18, borderRadius: 22, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surface, gap: 14 },
  group: { gap: 8 },
  title: { color: palette.ink, fontSize: 28, fontWeight: '800', flexShrink: 1 },
  heading: { color: palette.ink, fontSize: 20, fontWeight: '800' },
  label: { color: palette.ink, fontSize: 14, fontWeight: '700' },
  body: { color: palette.muted, fontSize: 15, lineHeight: 21 },
  wrapButton: { width: 'auto', minHeight: 44 },
  field: { gap: 5, minWidth: 0 },
  input: {
    minHeight: 44, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1,
    borderColor: palette.border, backgroundColor: palette.surface, color: palette.ink, fontSize: 16,
  },
  multiline: { minHeight: 66, textAlignVertical: 'top' },
  rtlInput: { writingDirection: 'rtl', textAlign: 'right' },
  notice: { backgroundColor: palette.mint, color: palette.ink, padding: 11, borderRadius: 10, fontSize: 15 },
  error: { backgroundColor: palette.errorSurface, color: palette.error },
});
