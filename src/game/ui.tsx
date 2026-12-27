import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Icon, type IconName } from './icons';

export const ink = '#191944';
export const deep = '#0a0c36';
export const link = '#363bb3';
export const muted = '#51546f';
export const bold = 'GameNunitoBold';
export const regular = 'GameNunito';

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
  const gold = variant === 'primary' || variant === 'start';
  const color =
    variant === 'tool' || variant === 'timer' || (variant === 'step' && !disabled) ? '#fff' :
    variant === 'step' ? '#686b91' :
    variant === 'link' ? link : variant === 'secondary' ? '#2d3088' : ink;
  const content = children ?? (
    <>
      {icon && (
        <View pointerEvents="none">
          <Icon name={icon} size={iconSize ?? (variant === 'timer' ? 16 : 21)} color={color} />
        </View>
      )}
      {!iconOnly && (
        <Text style={[styles.buttonText, { color }, variant === 'start' && styles.startText,
          (variant === 'primary' || variant === 'start') && styles.goldText, textStyle]}>{label}</Text>
      )}
    </>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => {
        if (!silent) click(gold);
        onPress();
      }}
      style={({ pressed }) => [
        styles.button, styles[variant], selected && styles.selected,
        disabled && (variant === 'step' ? styles.disabledStep : styles.disabled),
        style, pressed && styles.pressed,
      ]}>
      {gold && (
        <>
          <LinearGradient style={StyleSheet.absoluteFill} colors={disabled
            ? ['#e9e3ce', '#ddd6bc', '#d2c8a9', '#cbc0a1']
            : ['#ffea86', '#ffda48', '#ffcb29', '#ffbb19']}
            locations={[0, .16, .6, 1]} />
          <View pointerEvents="none" style={styles.goldBottom} />
          <View pointerEvents="none" style={styles.goldTop} />
          {variant === 'start' && (
            <>
              <LinearGradient pointerEvents="none" colors={['#fff5b845', '#fffbdc00']} style={styles.shine} />
              <LinearGradient pointerEvents="none" colors={['#fff5b845', '#fffbdc00']} style={[styles.shine, styles.shineSmall]} />
            </>
          )}
        </>
      )}
      {variant === 'tool' && (
        <LinearGradient style={StyleSheet.absoluteFill} colors={['#324796cc', '#1c2b75cc']} />
      )}
      {variant === 'step' && !disabled && (
        <LinearGradient style={StyleSheet.absoluteFill} colors={['#797bff', '#5958e7']} />
      )}
      {variant === 'step' && (
        <View pointerEvents="none" style={[styles.stepBottom, disabled && styles.disabledStepBottom]} />
      )}
      {content}
    </Pressable>
  );
}

export function Board({ children, style, radius = 25, border = 3 }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; radius?: number; border?: number;
}) {
  return (
    <View style={[styles.boardShadow, { borderRadius: radius }]}>
      <View style={[styles.board, { borderRadius: radius, borderWidth: border }, style]}>
        <LinearGradient colors={['#fffefa', '#fff', '#f6f7ff']} locations={[.01, .54, 1]} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={styles.boardBottom} />
        {children}
      </View>
    </View>
  );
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
  goldText: { fontSize: 18, textShadowColor: '#fff19e77', textShadowOffset: { width: 0, height: 1.5 }, textShadowRadius: 1 },
  startText: { fontSize: 23, letterSpacing: -.25 },
  primary: {
    borderWidth: 3, borderColor: deep, borderRadius: 19, minHeight: 54,
    paddingHorizontal: 13, paddingTop: 9, paddingBottom: 12, width: '100%', backgroundColor: '#ffcb29',
  },
  start: {
    borderWidth: 3, borderColor: deep, borderRadius: 22, minHeight: 64,
    gap: 12, paddingHorizontal: 15, paddingBottom: 4, width: '100%', backgroundColor: '#ffcb29',
    boxShadow: '0px 4px 0px #02073169, 0px 9px 16px #0e104d26',
  },
  goldBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, backgroundColor: '#f29212' },
  goldTop: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: '#fff59e' },
  shine: { position: 'absolute', left: '8%', width: '7.7%', top: 2, bottom: 6, transform: [{ skewX: '-31deg' }] },
  shineSmall: { left: '18%', width: '2.4%' },
  secondary: {
    borderRadius: 16, borderWidth: 2, borderColor: '#d5daf1', backgroundColor: '#f2f3ff',
    width: '100%', minHeight: 48, paddingVertical: 11, paddingHorizontal: 8,
  },
  link: { minHeight: 38, paddingHorizontal: 2 },
  tool: {
    minWidth: 44, height: 44, borderRadius: 28, borderWidth: 1.6,
    borderColor: '#8791e299', backgroundColor: '#253580', gap: 8,
    boxShadow: '0px 3px 1px #020b4673',
  },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#eaecfb' },
  timer: { borderRadius: 13, backgroundColor: '#504ace', paddingVertical: 11, paddingHorizontal: 15, minHeight: 44 },
  step: { width: 40, height: 39, borderRadius: 13, borderWidth: 2, borderColor: '#25216a', backgroundColor: '#5958e7' },
  stepBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: '#4942c5' },
  disabledStep: { backgroundColor: '#ebedf9', borderColor: '#cdd0e5' },
  disabledStepBottom: { backgroundColor: '#dce0f2' },
  disabled: { opacity: .5 },
  option: {
    minHeight: 54, width: '100%', paddingVertical: 9, paddingHorizontal: 13,
    borderWidth: 2, borderRadius: 15, borderColor: '#e1e4f4', backgroundColor: '#fff',
    justifyContent: 'space-between', gap: 12,
  },
  selected: { backgroundColor: '#efeefe', borderColor: '#6a63eb' },
  pressed: { opacity: .84, transform: [{ scale: .984 }] },
  boardShadow: {
    flexShrink: 1,
    boxShadow: '0px 4px 0px #07093b60, 0px 9px 22px #03084422',
  },
  board: { overflow: 'hidden', borderColor: deep, backgroundColor: '#fff' },
  boardBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 6, backgroundColor: '#c7cdef', borderTopWidth: 2, borderTopColor: '#e6e9ff' },
});
