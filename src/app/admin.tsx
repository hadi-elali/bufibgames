import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useRef, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Dashboard } from '@/admin/dashboard';
import { styles } from '@/admin/ui';
import { palette } from '@/constants/palette';
import { Button, gameFonts } from '@/game/ui';

export function generateMetadata(): Metadata {
  return { title: 'Admin-Dashboard' };
}

export default function AdminScreen() {
  useFonts(gameFonts);
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  return (
    <KeyboardAvoidingView style={local.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={[local.scroll, {
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 24,
        paddingLeft: insets.left + 16,
        paddingRight: insets.right + 16,
      }]}>
        <View style={local.content}>
          <View style={styles.row}>
            <Button label="Spieleübersicht" variant="link" style={styles.wrapButton} onPress={() => router.dismissTo('/')} />
          </View>
          <View style={styles.row}>
            <Image source={require('@/assets/brand/games-mark.png')} contentFit="contain" style={local.mark} accessible={false} aria-hidden />
            <Text accessibilityRole="header" aria-level={1} style={styles.title}>Admin-Dashboard</Text>
          </View>
          <Text style={styles.body}>{Platform.OS === 'web' ? 'Änderungen werden in diesem Browser gespeichert.' : 'Änderungen werden auf diesem Gerät gespeichert.'}</Text>
          <Dashboard scrollToTop={() => scroll.current?.scrollTo({ y: 0, animated: false })} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const local = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.canvas },
  scroll: { alignItems: 'center', flexGrow: 1 },
  content: { width: '100%', maxWidth: 850, gap: 14 },
  mark: { width: 40, height: 40 },
});
