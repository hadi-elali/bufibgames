import { StyleSheet } from 'react-native';

import { palette } from '@/constants/palette';
import { bold, regular } from '@/game/ui';

export const quizColors = {
  navy: '#03112A',
  navyLight: '#102950',
  turquoise: '#40EAD3',
  gold: '#FFDA74',
  correct: '#73F5AB',
  wrong: '#FF8793',
};

export const quizStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: quizColors.navy },
  scroll: { flexGrow: 1, alignItems: 'center' },
  page: { width: '100%', maxWidth: 660, gap: 14 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  toolbarText: { paddingHorizontal: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  buttonRow: { flexDirection: 'row', gap: 8 },
  brand: {
    flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8,
    borderBottomWidth: 1, borderColor: '#ffffff30',
  },
  logo: { width: 61, height: 61, borderRadius: 13 },
  largeLogo: { width: 86, height: 86, borderRadius: 19 },
  brandText: { flex: 1, gap: 3 },
  brandTitle: { fontFamily: bold, fontSize: 24, color: palette.white },
  brandSubtitle: { fontFamily: regular, fontSize: 15, color: '#C4D8EC' },
  rtl: { textAlign: 'right' },
  panel: { padding: 18, gap: 14, borderColor: '#55758D', width: '100%', borderRadius: 22 },
  goldPanel: { borderColor: quizColors.gold, backgroundColor: '#FFFBED' },
  text: { fontFamily: regular, fontSize: 16, color: palette.ink },
  muted: { fontFamily: regular, fontSize: 15, color: palette.muted },
  heading: { color: quizColors.navy, fontFamily: bold, fontSize: 23 },
  label: { color: palette.ink, fontFamily: bold, fontSize: 16 },
  badge: {
    color: quizColors.gold, backgroundColor: '#263044', borderColor: '#695B4A', borderWidth: 1,
    fontFamily: bold, fontSize: 14, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9,
  },
  notice: { color: palette.ink, backgroundColor: palette.gold, borderRadius: 12, fontFamily: bold, padding: 12 },
  input: {
    borderRadius: 13, borderWidth: 2, borderColor: palette.border, color: palette.ink, backgroundColor: palette.surface,
    fontFamily: regular, fontSize: 17, minHeight: 50, paddingHorizontal: 11,
  },
  ltrField: { writingDirection: 'ltr', textAlign: 'left' },
  avatar: { width: 49, minHeight: 46, paddingHorizontal: 3, paddingVertical: 5 },
  avatarIcon: { fontSize: 22, textAlign: 'center' },
  compact: { width: 'auto', paddingHorizontal: 14, flexGrow: 1, flexBasis: 105 },
  roomCode: {
    fontSize: 34, letterSpacing: 4, padding: 13, borderRadius: 13, overflow: 'hidden', writingDirection: 'ltr',
    textAlign: 'center', backgroundColor: quizColors.navy, color: quizColors.turquoise, fontFamily: bold,
  },
  player: {
    flex: 1, minWidth: 125, gap: 5, padding: 11, backgroundColor: '#E8F4EF', borderRadius: 14,
  },
  playerName: { flexShrink: 1, fontFamily: bold, color: quizColors.navy, fontSize: 17 },
  score: { fontFamily: bold, color: palette.ink, fontSize: 26 },
  compactText: { fontFamily: regular, fontSize: 14, color: palette.ink },
  roundRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 7,
    borderTopWidth: 1, borderColor: palette.border, paddingVertical: 7,
  },
  roundScores: { fontFamily: bold, fontSize: 16, color: palette.ink, writingDirection: 'ltr' },
  spacer: { gap: 8 },
  progress: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 5, backgroundColor: '#CEDCDB', borderRadius: 4 },
  passed: { backgroundColor: palette.primary },
  active: { backgroundColor: '#13A197' },
  goldSegment: { backgroundColor: '#EAB24C' },
  timer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 46,
    padding: 8, paddingHorizontal: 12, borderRadius: 11, backgroundColor: quizColors.navy,
  },
  timerText: { flexShrink: 1, color: quizColors.turquoise, fontFamily: bold, fontSize: 16 },
  timerUrgent: { color: quizColors.wrong },
  answerRow: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  answer: {
    width: 'auto', flex: 1, minHeight: 62, paddingHorizontal: 9, backgroundColor: quizColors.navyLight,
    borderColor: '#486D91', justifyContent: 'flex-start', borderRadius: 13,
  },
  answerText: { color: palette.white, fontFamily: bold, fontSize: 16, flexShrink: 1 },
  answerKey: { color: quizColors.turquoise, fontFamily: bold, fontSize: 15 },
  resolved: { opacity: 1, backgroundColor: '#E4EAED', borderColor: '#C1D0D9' },
  resolvedText: { color: quizColors.navy },
  answerRight: { backgroundColor: quizColors.correct, borderColor: '#3AA46A' },
  answerWrong: { backgroundColor: quizColors.wrong, borderColor: '#BA495A' },
  explanation: { padding: 12, gap: 6, borderRadius: 11, backgroundColor: '#E8F4EF' },
  link: { color: palette.primary, textDecorationLine: 'underline', fontFamily: bold, minHeight: 44, paddingVertical: 10 },
  recap: { gap: 8, paddingTop: 13, borderTopWidth: 1, borderColor: palette.border },
});
