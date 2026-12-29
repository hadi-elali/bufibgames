import { useId, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGameTranslation } from './i18n';
import { Board, Button, styles } from './ui';

export function Sheet({ title, children, footer, onClose }: {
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
});
