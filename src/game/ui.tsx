import { createContext, useContext, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { palette } from '@/constants/palette';

import { Icon, type IconName } from './icons';

export const { ink, muted } = palette;
export const link = palette.primary;
export const bold = 'GameNunitoBold';
export const regular = 'GameNunito';
export const gameFonts = {
  [regular]: require('@/assets/game/Nunito-Regular.ttf'),
  [bold]: require('@/assets/game/Nunito-Bold.ttf'),
};

export const ClickSound = createContext<(strong?: boolean) => void>(() => {});
export const useClickSound = () => useContext(ClickSound);

type ButtonStyle = 'primary' | 'start' | 'secondary' | 'link' | 'tool' | 'close' | 'timer' | 'step' | 'option';

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: ButtonStyle;
  disabled?: boolean;
  iconOnly?: boolean;
  silent?: boolean;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  iconSize?: number;
  children?: ReactNode;
};

export function Button({
  label, onPress, icon, variant = 'primary', disabled = false, iconOnly = false,
  silent = false, selected, style, textStyle, iconSize, children,
}: ButtonProps) {
  const click = useClickSound();
  const [focused, setFocused] = useState(false);
  const primary = variant === 'primary' || variant === 'start';
  const filled = primary || variant === 'timer' || (variant === 'step' && !disabled);
  const color = filled ? palette.white : variant === 'step' ? muted : link;
  const content = children ?? (
    <>
      {icon && (
        <View pointerEvents="none">
          <Icon name={icon} size={iconSize ?? (variant === 'timer' ? 16 : 21)} color={color} />
        </View>
      )}
      {!iconOnly && (
        <Text style={[styles.buttonText, { color }, primary && styles.primaryText,
          variant === 'start' && styles.startText, textStyle]}>{label}</Text>
      )}
    </>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      aria-pressed={selected}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={() => {
        if (!silent) click(primary);
        onPress();
      }}
      style={({ pressed }) => [
        styles.button, styles[variant], selected && styles.selected,
        disabled && (variant === 'step' ? styles.disabledStep : styles.disabled),
        style, focused && (filled ? styles.focusLight : styles.focus), pressed && styles.pressed,
      ]}>
      {content}
    </Pressable>
  );
}

export function Board({ children, style, radius = 25, border = 3 }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; radius?: number; border?: number;
}) {
  return <View style={[styles.board, { borderRadius: radius, borderWidth: border }, style]}>{children}</View>;
}

export const styles = StyleSheet.create({
  heading: { color: ink, fontFamily: bold, fontSize: 24, lineHeight: 28, letterSpacing: -.45, textAlign: 'center' },
  paragraph: { color: muted, fontFamily: regular, fontSize: 16, lineHeight: 23 },
  centered: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    position: 'relative', flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    gap: 10, overflow: 'hidden',
  },
  buttonText: { fontFamily: bold, fontSize: 16, textAlign: 'center', flexShrink: 1 },
  primaryText: { fontSize: 18 },
  startText: { fontSize: 23, letterSpacing: -.25 },
  primary: {
    borderWidth: 2, borderColor: palette.primary, borderRadius: 27, minHeight: 54,
    paddingHorizontal: 13, paddingVertical: 9, width: '100%', backgroundColor: palette.primary,
  },
  start: {
    borderWidth: 2, borderColor: palette.primary, borderRadius: 36, minHeight: 64,
    gap: 12, paddingHorizontal: 15, paddingVertical: 8, width: '100%', backgroundColor: palette.primary,
  },
  secondary: {
    borderRadius: 16, borderWidth: 2, borderColor: palette.border, backgroundColor: palette.surface,
    width: '100%', minHeight: 48, paddingVertical: 11, paddingHorizontal: 8,
  },
  link: { minHeight: 38, paddingHorizontal: 2 },
  tool: {
    minWidth: 44, height: 44, borderRadius: 28, borderWidth: 1.6,
    borderColor: palette.border, backgroundColor: palette.surface, gap: 8,
  },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.mint },
  timer: { borderRadius: 22, backgroundColor: palette.primary, paddingVertical: 11, paddingHorizontal: 15, minHeight: 44 },
  step: { width: 40, height: 39, borderRadius: 13, borderWidth: 2, borderColor: palette.primary, backgroundColor: palette.primary },
  disabledStep: { backgroundColor: palette.canvas, borderColor: palette.border },
  disabled: { opacity: .5 },
  option: {
    minHeight: 54, width: '100%', paddingVertical: 9, paddingHorizontal: 13,
    borderWidth: 2, borderRadius: 15, borderColor: palette.border, backgroundColor: palette.surface,
    justifyContent: 'space-between', gap: 12,
  },
  selected: { backgroundColor: palette.mint, borderColor: palette.primary },
  focus: { outlineColor: palette.primary, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -2 },
  focusLight: { outlineColor: palette.gold, outlineStyle: 'solid', outlineWidth: 2, outlineOffset: -4 },
  pressed: { opacity: .84, transform: [{ scale: .984 }] },
  board: {
    flexShrink: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    boxShadow: '0px 8px 26px #153B3610',
  },
});
