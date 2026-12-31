import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { Icon, Picture } from '@/game/icons';
import { useGameTranslation } from '@/game/i18n';
import { Board, bold, Button, styles as gameStyles } from '@/game/ui';

import { cardFace } from './cards';
import { activeTeam, teamIds, winningTeam, type Match } from './round';

export function ErklaersGame({ match, remaining, onStart, onCard, onContinue, onNewGame }: {
  match: Match;
  remaining: number;
  onStart: () => void;
  onCard: (guessed: boolean) => void;
  onContinue: () => void;
  onNewGame: () => void;
}) {
  const { language, t } = useGameTranslation();
  const numbers = useMemo(() => new Intl.NumberFormat(language), [language]);
  const names = teamIds.map(team => match.names[team] || t('erklaersTeam', { number: numbers.format(team + 1) }));
  const team = activeTeam(match.turn);
  const teamTurn = t('erklaersTeamTurn', { team: names[team] });
  const round = t('erklaersRound', { round: numbers.format(Math.floor(match.turn / teamIds.length) + 1), total: numbers.format(match.rounds) });

  if (match.stage.phase === 'handoff') {
    return (
      <>
        <View style={styles.handoff} accessibilityLiveRegion="polite" aria-live="polite">
          <Text style={styles.round}>{round}</Text>
          <Picture name="players" size={52} />
          <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>{teamTurn}</Text>
          <Text style={[gameStyles.paragraph, gameStyles.centered]}>{t('erklaersPass')}</Text>
        </View>
        <Button label={t('erklaersStartTurn')} variant="start" icon="play" onPress={onStart} />
      </>
    );
  }

  if (match.stage.phase === 'playing') {
    const { term, forbidden } = cardFace(match.deck[match.nextCard - 1], language);
    return (
      <>
        <View style={styles.turnBar}>
          <View style={styles.turnLabel}>
            <Text style={styles.round}>{round}</Text>
            <Text style={styles.teamLabel}>{names[team]}</Text>
          </View>
          <View style={[styles.timer, remaining <= 10 && styles.timerLow]}>
            <Icon name="clock" size={18} color={remaining <= 10 ? palette.error : palette.primary} />
            <Text role="timer" style={[styles.timerText, remaining <= 10 && styles.timerLowText]}>
              {t('erklaersSeconds', { count: numbers.format(remaining) })}
            </Text>
          </View>
        </View>
        <Board radius={19} border={2} style={styles.card}>
          <Text accessibilityRole="header" aria-level={2} style={styles.term}>{term}</Text>
          <View style={styles.forbidden}>
            <Text style={styles.forbiddenLabel}>{t('erklaersForbiddenWords')}</Text>
            <View role="list" accessibilityLabel={t('erklaersForbiddenWords')} style={styles.words}>
              {forbidden.map(word => (
                <View role="listitem" key={word} style={styles.wordChip}><Text style={styles.word}>{word}</Text></View>
              ))}
            </View>
          </View>
        </Board>
        <View style={styles.actions}>
          <Button label={t('erklaersGuessed')} icon="check" silent onPress={() => onCard(true)} />
          <Button label={t('erklaersSkip')} variant="secondary" style={styles.action} silent onPress={() => onCard(false)} />
          <Button label={t('erklaersForbidden')} icon="close" variant="secondary" style={[styles.action, styles.forbiddenAction]}
            textStyle={styles.timerLowText} silent onPress={() => onCard(false)} />
        </View>
      </>
    );
  }

  const finished = match.stage.phase === 'finished';
  const winner = finished ? winningTeam(match.scores) : null;
  return (
    <>
      <View style={styles.handoff} accessibilityLiveRegion="polite" aria-live="polite">
        <Text style={styles.round}>{finished ? t('erklaersFinalScore') : t('timeUp')}</Text>
        {finished && <Picture name="trophy" size={52} />}
        <Text accessibilityRole="header" aria-level={2} style={gameStyles.heading}>
          {finished ? (winner === null ? t('tie') : t('erklaersWinner', { team: names[winner] })) : t('erklaersScore')}
        </Text>
        <View style={styles.scores}>
          {teamIds.map(index => (
            <View key={index} style={[styles.score, winner === index && styles.winningScore]}>
              <Text style={styles.scoreName}>{names[index]}</Text>
              <Text style={styles.scoreValue}>{numbers.format(match.scores[index])}</Text>
            </View>
          ))}
        </View>
      </View>
      <Button label={t(finished ? 'newGame' : 'erklaersNextTurn')} icon={finished ? 'replay' : undefined}
        onPress={finished ? onNewGame : onContinue} />
    </>
  );
}

const styles = StyleSheet.create({
  handoff: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  round: { color: palette.muted, fontFamily: bold, fontSize: 14, textAlign: 'center' },
  turnBar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  turnLabel: { alignItems: 'flex-start', flexShrink: 1 },
  teamLabel: { color: palette.ink, fontFamily: bold, fontSize: 17 },
  timer: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 105,
    paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16, backgroundColor: palette.mint,
  },
  timerText: { color: palette.primaryDark, fontFamily: bold, fontSize: 18, fontVariant: ['tabular-nums'] },
  timerLow: { backgroundColor: palette.errorSurface },
  timerLowText: { color: palette.error },
  card: { alignItems: 'center', padding: 14, gap: 12, borderColor: '#E8D19B', backgroundColor: '#FFF8E7' },
  term: { color: palette.ink, fontFamily: bold, fontSize: 34, textAlign: 'center', width: '100%' },
  forbidden: { width: '100%', gap: 8, paddingTop: 10, borderTopWidth: 1, borderColor: '#E8D19B' },
  forbiddenLabel: { color: palette.error, fontFamily: bold, fontSize: 16, textAlign: 'center' },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  wordChip: { maxWidth: '100%', backgroundColor: palette.errorSurface, borderRadius: 16, paddingHorizontal: 11, paddingVertical: 5 },
  word: { color: palette.error, fontFamily: bold, fontSize: 16, textAlign: 'center' },
  actions: { gap: 8 },
  action: { minHeight: 54 },
  forbiddenAction: { borderColor: '#E4BCC1', backgroundColor: palette.errorSurface },
  scores: { width: '100%', flexDirection: 'row', gap: 8 },
  score: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 10, borderRadius: 15,
    borderWidth: 1, borderColor: palette.border, backgroundColor: palette.canvas,
  },
  winningScore: { borderColor: '#D5A556', backgroundColor: palette.gold },
  scoreName: { width: '100%', color: palette.ink, fontFamily: bold, fontSize: 16, textAlign: 'center' },
  scoreValue: { color: palette.primaryDark, fontFamily: bold, fontSize: 30, textAlign: 'center' },
});
