import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { palette } from '@/constants/palette';

import type { Dimensions } from './board';
import { formatTime, spiesLeft, type Config, type Game } from './game';
import { categoryLabel, useGameTranslation } from './i18n';
import { Icon, Picture, type PictureName } from './icons';
import { localizedWord } from './locales/words';
import { bold, Board, Button, muted, styles, useClickSound } from './ui';

type RoundProps = {
  game: Game;
  config: Config;
  size: Dimensions;
  exposed: boolean;
  picked: number | null;
  seconds: number;
  coverAction: ReactNode;
  onReveal: () => void;
  onClock: () => void;
  onBeginVote: () => void;
  onPick: (id: number) => void;
  onConfirmVote: () => void;
  onTie: () => void;
  onNextClues: () => void;
  onGuess: (correct: boolean) => void;
  onAgain?: () => void;
  onQuit: () => void;
};

function Body({ children }: { children: string }) {
  return <Text style={[styles.paragraph, local.body]}>{children}</Text>;
}

function Progress({ active, total }: { active: number; total: number }) {
  return (
    <View style={local.progress} accessible={false}>
      {Array.from({ length: total }, (_, index) => (
        <View key={index} style={[local.track, index === active && local.current, index < active && local.done]} />
      ))}
    </View>
  );
}

function CardBack({ secretVote, onReveal }: { secretVote: boolean; onReveal: () => void }) {
  const { t } = useGameTranslation();
  const click = useClickSound();
  const label = t(secretVote ? 'ballot' : 'revealCard');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        click();
        onReveal();
      }}
      style={({ pressed }) => [local.cardBack, pressed && styles.pressed]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="card-back" cx="50%" cy="70%" r="78%">
            <Stop offset="0" stopColor={palette.primary} />
            <Stop offset="1" stopColor={palette.primaryDark} />
          </RadialGradient>
        </Defs>
        <Rect width="100" height="100" fill="url(#card-back)" />
      </Svg>
      <View pointerEvents="none" style={local.cardOutline}>
        <View style={[local.corner, local.topLeft]} />
        <View style={[local.corner, local.topRight]} />
        <View style={[local.corner, local.bottomLeft]} />
        <View style={[local.corner, local.bottomRight]} />
      </View>
      <View style={local.artRing}>
        <Icon name={secretVote ? 'vote' : 'lock'} size={34} color={palette.gold} />
      </View>
      <Text style={local.cardLabel}>{label}</Text>
    </Pressable>
  );
}

function RoleHint({ hint }: { hint: string }) {
  const { t } = useGameTranslation();
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Button variant="link" label={t(visible ? 'hideHint' : 'showHint')}
        textStyle={!visible && local.showHint} onPress={() => setVisible(current => !current)} />
      <View accessibilityLiveRegion="polite" style={local.hint}>
        {visible && <Text style={local.topic}>{hint}</Text>}
      </View>
    </>
  );
}

export function Round(props: RoundProps) {
  const { language, t } = useGameTranslation();
  const { config, game, size, exposed, picked, seconds } = props;
  const word = game.displayWord ?? localizedWord(game.word, game.category, language);
  const heading = [styles.heading, { fontSize: size.compact ? 25 : 30, lineHeight: size.compact ? 30 : 36 }];
  const action = { marginTop: size.short ? 17 : 22 };
  const flow = {
    paddingTop: size.short ? 17 : size.compact ? 22 : 27,
    paddingBottom: size.short ? 24 : size.compact ? 28 : 32,
    paddingHorizontal: size.compact ? 19 : 28,
  };

  function art(name: PictureName, marginTop = 6) {
    return <View style={[local.art, { marginTop }]}><Picture name={name} size={size.compact ? 60 : 68} /></View>;
  }

  function handoff(secretVote: boolean) {
    const position = secretVote ? game.voteIndex : game.revealIndex;
    const playerId = secretVote ? game.alive[position] : position;
    const count = secretVote ? game.alive.length : game.names.length;
    const isSpy = game.spies.includes(playerId);
    return (
      <>
        <Text style={local.eyebrow}>{t(secretVote ? 'voteProgress' : 'cardProgress', { position: position + 1, total: count })}</Text>
        <Progress active={position} total={count} />
        {exposed ? (
          <>
            <View style={[local.face, size.short && local.shortFace]}>
              <LinearGradient colors={[palette.surface, palette.mint]} start={{ x: 0, y: 0 }} end={{ x: .6, y: 1 }} style={StyleSheet.absoluteFill} />
              <View>
                <Picture name="cards" size={size.short ? 44 : size.compact ? 60 : 68} />
              </View>
              <Text style={local.roleLabel}>{t(isSpy ? 'yourRole' : 'yourWord')}</Text>
              <Text style={[heading, local.word]}>{isSpy ? t('imposter') : word}</Text>
              {isSpy && config.categoryHint ? (
                <RoleHint key={playerId} hint={game.displayHint || categoryLabel(game.category, t)} />
              ) : (
                <Text style={local.topic}>{isSpy ? t('noWord') : categoryLabel(game.category, t)}</Text>
              )}
            </View>
            <Body>{t(isSpy ? 'imposterHint' : 'wordHint')}</Body>
            {props.coverAction && <View style={action}>{props.coverAction}</View>}
          </>
        ) : (
          <>
            <Text style={[styles.paragraph, styles.centered]}>{t('passPhone')}</Text>
            <Text style={[heading, local.name]}>{game.names[playerId]}</Text>
            <CardBack secretVote={secretVote} onReveal={props.onReveal} />
            <View style={local.privacy}>
              <Icon name="eye" size={19} color={muted} />
              <Text style={local.smallNote}>{t('privacy')}</Text>
            </View>
          </>
        )}
      </>
    );
  }

  function voting(secret: boolean) {
    const voter = secret ? game.alive[game.voteIndex] : null;
    const options = game.alive.filter(id => id !== voter);
    return (
      <>
        <Text style={local.eyebrow}>{t(secret ? 'secretVote' : 'vote')}</Text>
        <Text style={[heading, local.afterEyebrow]}>{voter === null ? t('voteQuestion') : game.names[voter]}</Text>
        <Body>{t(secret ? 'ballotHint' : 'voteHint')}</Body>
        <View style={local.voteGrid}>
          {options.map(id => (
            <View key={id} style={[local.voteCell, size.narrow && local.narrowCell]}>
              <Button variant="secondary" label={game.names[id]} selected={picked === id} onPress={() => props.onPick(id)} />
            </View>
          ))}
        </View>
        <Button style={action} label={t(secret ? 'castVote' : 'confirmVote')} icon="check"
          disabled={picked === null} onPress={props.onConfirmVote} />
        {!secret && <Button variant="link" style={local.followUp} label={t('tie')} onPress={props.onTie} />}
      </>
    );
  }

  function clues() {
    const expired = seconds === 0;
    const running = game.until !== null;
    return (
      <>
        <Text style={local.eyebrow}>{t('cluesRound', { number: game.turn })}</Text>
        {art(config.minutes ? 'timer' : 'players', 14)}
        <Text style={heading}>{t('starter', { name: game.names[game.starter ?? 0] })}</Text>
        <Body>{t('cluesHint')}</Body>
        {config.minutes > 0 && (
          <View style={local.clockBox}>
            {expired ? <Text style={local.timeUp}>{t('timeUp')}</Text> : (
              <>
                <Text accessibilityLabel={formatTime(seconds)} style={[local.clock, running && seconds <= 10 && local.runningOut]}>{formatTime(seconds)}</Text>
                <Button variant="timer" label={t(running ? 'pause' : game.clockStarted ? 'resume' : 'startTimer')}
                  icon={running ? 'pause' : 'play'} onPress={props.onClock} />
              </>
            )}
          </View>
        )}
        <Button style={action} label={t('goToVote')} icon="vote" onPress={props.onBeginVote} />
        <Text style={[local.smallNote, local.countLabel]}>{t('remaining', { players: game.alive.length, imposters: spiesLeft(game) })}</Text>
      </>
    );
  }

  function nextRound() {
    const tied = game.stage === 'tied';
    const wasSpy = game.out !== null && game.spies.includes(game.out);
    const left = spiesLeft(game);
    const title = tied ? t('tie') : t('eliminated', { name: game.names[game.out ?? 0] });
    const note = tied ? t('tieHint') :
      t(wasSpy ? 'foundImposter' : 'knewWord') + ' ' + t('impostersLeft', { count: left });
    return (
      <>
        {art(tied ? 'level' : wasSpy ? 'spies' : 'players')}
        <Text style={heading}>{title}</Text>
        <Body>{note}</Body>
        <Button style={action} label={t('moreClues')} icon="play" onPress={props.onNextClues} />
      </>
    );
  }

  function guess() {
    const solo = game.spies.length === 1;
    return (
      <>
        <Text style={local.eyebrow}>{t('lastChance')}</Text>
        {art('spies', 14)}
        <Text style={heading}>{t(solo ? 'caughtSolo' : 'caughtTeam')}</Text>
        <Text style={local.caught}>{game.spies.map(id => game.names[id]).join(', ')}</Text>
        <Body>{t(solo ? 'guessSolo' : 'guessTeam') + ' ' + t('decideGuess')}</Body>
        <Button style={action} label={t('guessWrong')} onPress={() => props.onGuess(false)} />
        <Button style={local.followUp} variant="secondary" label={t('guessRight')} onPress={() => props.onGuess(true)} />
      </>
    );
  }

  function result() {
    const stopped = game.winner === 'stop';
    const groupWon = game.winner === 'group';
    const showReason = !stopped && game.winner !== 'spies-manual';
    const team = game.spies.length > 1;
    const title = t(stopped ? 'revealResult' : groupWon ? 'groupWins' : team ? 'impostersWin' : 'imposterWins');
    const reason = config.lastChance && !spiesLeft(game)
      ? t(groupWon ? 'lastGuessWrong' : 'lastGuessRight')
      : t(groupWon ? 'allCaught' : 'parity');
    return (
      <>
        {art(stopped ? 'cards' : groupWon ? 'trophy' : 'spies')}
        <Text style={heading}>{title}</Text>
        {showReason && <Body>{reason}</Body>}
        {config.ballot && showReason && game.out !== null && <Body>{t('votedOut', { name: game.names[game.out] })}</Body>}
        <View style={local.summary}>
          <View style={local.summaryItem}>
            <Text style={local.summaryLabel}>{t('secretWord')}</Text>
            <Text style={local.summaryValue}>{word}</Text>
          </View>
          <View style={[local.summaryItem, local.teamItem]}>
            <Text style={local.summaryLabel}>{t(team ? 'imposterTeam' : 'imposter')}</Text>
            <Text style={[local.summaryValue, local.teamText]}>{game.spies.map(id => game.names[id]).join(', ')}</Text>
          </View>
        </View>
        {props.onAgain ? <Button style={action} label={t('playAgain')} icon="replay" onPress={props.onAgain} />
          : <Body>{t('noGameWords')}</Body>}
        <Button style={local.followUp} variant="link" label={t('home')} onPress={props.onQuit} />
      </>
    );
  }

  let content;
  switch (game.stage) {
    case 'deal': content = handoff(false); break;
    case 'clues': content = clues(); break;
    case 'vote': content = voting(false); break;
    case 'ballot': content = exposed ? voting(true) : handoff(true); break;
    case 'out': case 'tied': content = nextRound(); break;
    case 'guess': content = guess(); break;
    case 'end': content = result(); break;
  }

  return <Board radius={size.radius} border={size.border} style={flow}>{content}</Board>;
}

const local = StyleSheet.create({
  body: { maxWidth: 330, alignSelf: 'center', marginTop: 12, textAlign: 'center' },
  art: { alignSelf: 'center', marginBottom: 16 },
  eyebrow: { fontFamily: bold, fontSize: 14, letterSpacing: 1.7, textAlign: 'center', color: palette.primary, textTransform: 'uppercase' },
  afterEyebrow: { marginTop: 14 },
  progress: { flexDirection: 'row', gap: 6, height: 7, width: '100%', maxWidth: 190, alignSelf: 'center', marginTop: 12, marginBottom: 18 },
  track: { flex: 1, backgroundColor: palette.mint, borderRadius: 6 },
  current: { backgroundColor: palette.goldStrong },
  done: { backgroundColor: palette.primary },
  name: { marginTop: 3 },
  cardBack: {
    minHeight: 195, width: '100%', marginTop: 20, borderRadius: 22, borderWidth: 3,
    borderColor: palette.primaryDark, backgroundColor: palette.primary, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center', gap: 9, padding: 18,
  },
  cardOutline: { position: 'absolute', top: 10, left: 10, bottom: 10, right: 10, borderWidth: 1.5, borderColor: palette.mintStrong, borderRadius: 12 },
  corner: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: palette.gold },
  topLeft: { left: 6, top: 6 },
  topRight: { right: 6, top: 6 },
  bottomLeft: { left: 6, bottom: 6 },
  bottomRight: { right: 6, bottom: 6 },
  artRing: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: palette.mintStrong, alignItems: 'center', justifyContent: 'center' },
  cardLabel: { fontFamily: bold, fontSize: 19, textAlign: 'center', color: palette.white },
  privacy: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9, marginTop: 18 },
  smallNote: { fontFamily: bold, fontSize: 15, color: muted, textAlign: 'center', flexShrink: 1 },
  countLabel: { marginTop: 18 },
  face: {
    minHeight: 245, borderRadius: 20, borderWidth: 2, borderColor: palette.border, backgroundColor: palette.mint,
    overflow: 'hidden', padding: 16, alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 5,
  },
  shortFace: { minHeight: 160, padding: 12, gap: 5 },
  roleLabel: { fontFamily: bold, fontSize: 16, color: palette.primary },
  word: { maxWidth: '100%' },
  hint: { maxWidth: '100%' },
  showHint: { color: '#A3440B' },
  topic: { fontFamily: bold, fontSize: 16, color: palette.primary, backgroundColor: palette.surface, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 5, overflow: 'hidden', textAlign: 'center' },
  clockBox: {
    marginTop: 19, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center',
    gap: 16, borderRadius: 18, paddingVertical: 13, paddingHorizontal: 10, backgroundColor: palette.mint,
  },
  clock: { fontFamily: bold, color: palette.ink, fontSize: 32, fontVariant: ['tabular-nums'] },
  runningOut: { color: palette.error },
  timeUp: { fontFamily: bold, fontSize: 23, color: palette.error },
  voteGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 9, marginTop: 16, marginBottom: 2 },
  voteCell: { width: '48.5%' },
  narrowCell: { width: '48%' },
  followUp: { marginTop: 13 },
  caught: { fontFamily: bold, color: palette.error, fontSize: 20, marginTop: 8, textAlign: 'center' },
  summary: { gap: 10, marginTop: 17 },
  summaryItem: { backgroundColor: palette.mint, borderRadius: 17, paddingVertical: 14, paddingHorizontal: 12, gap: 2 },
  summaryLabel: { color: palette.muted, fontFamily: bold, textAlign: 'center', fontSize: 16 },
  summaryValue: { color: palette.ink, fontFamily: bold, textAlign: 'center', fontSize: 21 },
  teamItem: { backgroundColor: palette.errorSurface },
  teamText: { color: palette.error },
});
