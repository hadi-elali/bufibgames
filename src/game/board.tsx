import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

import { customIndex, maxSpies, type Config } from './game';
import { levelLabels, useGameTranslation } from './i18n';
import { Icon, Picture, type PictureName } from './icons';
import { bold, Board, Button, ink, link, muted, styles } from './ui';
import { sets } from './words';

const logo = require('../../assets/images/shia-imposter-title-image.png');
const skyline = require('../../assets/game/skyline.webp');
const nightSky = '#0A195F';

export function GameBackground({ width, height }: { width: number; height: number }) {
  const fillsScreen = width / height >= 1.4;
  const skylineHeight = fillsScreen ? height : Math.min(width * .66, height * .6);

  return (
    <View pointerEvents="none" aria-hidden style={local.background}>
      <View style={[local.skyline, { height: skylineHeight }]}>
        <Image source={skyline} contentFit="cover" contentPosition="bottom" style={StyleSheet.absoluteFill} />
        {!fillsScreen && (
          <LinearGradient colors={[nightSky, '#0A195F00']} style={local.skylineFade} />
        )}
      </View>
    </View>
  );
}

export function Brand({ width, marginBottom }: { width: number; marginBottom: number }) {
  const { t } = useGameTranslation();
  return (
    <Image source={logo} contentFit="contain" accessibilityRole="image"
      accessibilityLabel={t('brand')} style={{ width, height: width / 3, marginBottom}} />
  );
}

export function dimensions(width: number, height: number, inRound: boolean) {
  const phone = width <= 760;
  const compact = width <= 520;
  const narrow = width <= 365;
  const short = phone && height <= 735;
  const veryShort = phone && height <= 620;
  const tablet = width > 760 && width <= 960;
  const tall = !phone && height >= 945;
  const shortDesktop = !phone && height <= 825;
  const lowDesktop = !phone && height <= 704;
  const surface = Math.min(
    tablet ? 450 : inRound ? (compact ? 425 : 460) :
    compact ? 425 : phone ? 460 : tall ? 514 : lowDesktop ? 433 : shortDesktop ? 462 : 486,
    width - (narrow ? 22 : compact ? 32 : tablet ? 34 : 38),
  );
  const logoRatio = inRound ? (short ? .63 : compact ? .73 : .76) :
    veryShort ? .86 : short ? .9 : compact ? 1.08 : phone ? 1.09 :
    tablet ? 1.05 : lowDesktop ? 1 : shortDesktop ? 1.15 : 1.19;
  return {
    surface,
    brand: Math.min(width * (height <= 560 && width >= 560 ? .45 : .96), Math.max(inRound ? 220 : 0, surface * logoRatio)),
    brandGap: short ? 6 : tall && !inRound ? 22 : compact ? 11 : shortDesktop && !inRound ? 8 : 13,
    compact, narrow, short,
    top: veryShort ? 56 : short ? 59 : compact ? (inRound ? 68 : 70) : phone ? 65 : tablet ? 58 : 36,
    bottom: veryShort ? 16 : short ? 30 : inRound ? (phone ? 48 : 32) :
      compact ? Math.min(width * .28, height * .115) : phone ? width * .14 : 29,
    toolTop: short ? 12 : phone ? 16 : tablet ? 20 : 27,
    toolInset: phone ? 18 : tablet ? 21 : 34,
    toolHeight: veryShort ? 40 : phone || tablet ? 44 : 50,
    row: veryShort ? 53 : short ? 56 : compact ? Math.max(56, Math.min(height * .0765, 69)) :
      phone ? 70 : lowDesktop ? 59 : shortDesktop ? 66 : tall ? 79 : 73,
    padding: narrow ? 12 : compact ? Math.max(15, Math.min(width * .0475, 22)) :
      phone || lowDesktop ? 25 : shortDesktop ? 27 : tall ? 32 : 30,
    radius: compact ? 25 : phone ? 27 : 32,
    border: compact ? 3 : 4,
    startHeight: (veryShort ? 50 : short ? 55 : compact ? 60 : phone ? 68 :
      lowDesktop ? 62 : shortDesktop ? 69 : tall ? 80 : 74) + 4,
    gap: short ? 14 : compact ? 17 : phone || shortDesktop ? 19 : tall ? 26 : 23,
    labelSize: narrow ? 16 : compact ? Math.max(16, Math.min(width * .0456, 19.28)) :
      phone ? 18.88 : lowDesktop ? 18.56 : shortDesktop ? 19.68 : tall ? 22 : 20.64,
    valueSize: narrow ? 14.56 : compact ? Math.max(15.12, Math.min(width * .0407, 17.04)) :
      phone ? 16.96 : lowDesktop ? 16.64 : tall ? 19.2 : 17.8,
    iconSize: narrow ? 28 : compact ? Math.max(31, Math.min(width * .0885, 38)) :
      phone ? 37 : tall ? 43 : shortDesktop ? 38 : 40,
    labelGap: narrow ? 7 : compact ? Math.max(9, Math.min(width * .027, 12)) :
      phone ? 13 : tall ? 18 : shortDesktop ? 14 : 16,
    stepWidth: narrow ? 37 : compact ? 40 : phone ? 43 : 45,
    counter: narrow ? 41 : compact ? 47 : phone ? 53 : lowDesktop ? 55 : 61,
    showQuickNote: !veryShort,
  };
}

export type Dimensions = ReturnType<typeof dimensions>;

type SetupProps = {
  config: Config;
  size: Dimensions;
  canStart: boolean;
  empty: boolean;
  changeCount: (field: 'players' | 'imposters', direction: number) => void;
  open: (dialog: 'names' | 'themes' | 'level' | 'minutes') => void;
};

export function Setup({ config, size, canStart, empty, changeCount, open }: SetupProps) {
  const { rtl, t } = useGameTranslation();
  const onlyCustom = config.themes.length === 1 && config.themes[0] === customIndex;
  const themeLabel = config.themes.length === 1 ? t(sets[config.themes[0]]?.shortKey ?? 'themeCustomShort') :
    config.themes.length === sets.length && !config.themes.includes(customIndex) ? t('allThemes') :
    t('activeThemes', { count: config.themes.length });

  function label(name: string, picture: PictureName) {
    return (
      <View style={[styles.row, local.setupLabel, { gap: size.labelGap }]}>
        <Picture name={picture} size={size.iconSize} />
        <Text style={[local.setupText, { fontSize: size.labelSize }]}>{name}</Text>
      </View>
    );
  }

  function countRow(field: 'players' | 'imposters', picture: PictureName, min: number, max: number) {
    const step = { width: size.stepWidth, height: size.stepWidth - (size.narrow ? 0 : 1) };
    return (
      <View style={[local.setupRow, { minHeight: size.row }, field === 'imposters' && local.divider]}>
        {label(t(field), picture)}
        <View style={styles.row}>
          <Button variant="step" label={t(field === 'players' ? 'fewerPlayers' : 'fewerImposters')} icon="minus" iconOnly
            disabled={config[field] <= min} style={step} onPress={() => changeCount(field, -1)} />
          <Text style={[local.number, { width: size.counter, fontSize: size.compact ? 22 : 26 }]}>{config[field]}</Text>
          <Button variant="step" label={t(field === 'players' ? 'morePlayers' : 'moreImposters')} icon="plus" iconOnly
            disabled={config[field] >= max} style={step} onPress={() => changeCount(field, 1)} />
        </View>
      </View>
    );
  }

  function choiceRow(field: 'themes' | 'level' | 'minutes', name: string, picture: PictureName, value: string, disabled = false) {
    return (
      <Button variant="option" label={name + ', ' + value} disabled={disabled}
        style={[local.setupRow, local.setupChoice, local.divider, { minHeight: size.row, opacity: 1 }]}
        onPress={() => open(field)}>
        {label(name, picture)}
        <View style={[styles.row, local.setupChoiceValue, { gap: size.narrow ? 1 : 4 }]}>
          <Text style={[local.value, { fontSize: size.valueSize }, disabled && local.unavailable]}>{value}</Text>
          {!disabled && (
            <View style={rtl && local.mirrored}>
              <Icon name="chevron" color={link} size={size.compact ? 17 : 19} />
            </View>
          )}
        </View>
      </Button>
    );
  }

  return (
    <>
      <Board radius={size.radius} border={size.border}
        style={{ paddingHorizontal: size.padding, paddingTop: size.compact ? 7 : 10, paddingBottom: size.compact ? 13 : 16 }}>
        {countRow('players', 'players', 3, 16)}
        {countRow('imposters', 'spies', 1, maxSpies(config.players))}
        {choiceRow('themes', t('themes'), 'cards', themeLabel)}
        {choiceRow('level', t('difficulty'), 'level', t(onlyCustom ? 'noLevel' : levelLabels[config.level]), onlyCustom)}
        {choiceRow('minutes', t('timer'), 'timer', config.minutes ? t('minutesShort', { count: config.minutes }) : t('off'))}
      </Board>
      {empty && <Text accessibilityLiveRegion="polite" style={[styles.paragraph, styles.centered]}>{t('noGameWords')}</Text>}
      <Button variant="start" label={t('start')} icon="play" disabled={!canStart}
        style={{ marginTop: size.gap, minHeight: size.startHeight }}
        textStyle={{ fontSize: size.compact ? 23 : 28 }} onPress={() => open('names')} />
      {size.showQuickNote && (
        <View style={[local.quick, { marginTop: size.short ? 13 : size.compact ? 16 : 19 }]}>
          <Icon name="phone" color={link} size={18} />
          <Text style={local.quickText}>{t('onePhone')}</Text>
          <View style={local.dot} />
          <Text style={local.quickText}>{t('playerRange')}</Text>
        </View>
      )}
    </>
  );
}

const local = StyleSheet.create({
  background: { ...StyleSheet.absoluteFill, backgroundColor: nightSky },
  skyline: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  skylineFade: { height: '30%' },
  setupRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 0 },
  setupChoice: { borderWidth: 0, borderRadius: 0, paddingVertical: 0, paddingHorizontal: 0, backgroundColor: 'transparent' },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  setupLabel: { flexShrink: 1 },
  setupText: { color: ink, fontFamily: bold, flexShrink: 1, letterSpacing: -.3 },
  setupChoiceValue: { flexShrink: 1 },
  value: { color: link, fontFamily: bold, flexShrink: 1 },
  mirrored: { transform: [{ scaleX: -1 }] },
  unavailable: { color: muted },
  number: { color: ink, fontFamily: bold, textAlign: 'center', fontVariant: ['tabular-nums'] },
  quick: {
    alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16, backgroundColor: palette.surface,
  },
  quickText: { color: muted, fontFamily: bold, fontSize: 15 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: muted, marginHorizontal: 2 },
});
