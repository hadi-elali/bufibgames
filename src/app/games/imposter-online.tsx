import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';
import { maxSpies } from '@/game/game';
import { useGameTranslation, type TranslationKey } from '@/game/i18n';
import { Button } from '@/game/ui';
import { useOnlineImposter, type Match } from '@/games/imposter-online/connection';
import { playerBackendConfigured } from '@/player/client';
import { usePlayerCopy } from '@/player/copy';
import { usePlayerSession } from '@/player/session';
import { PlayerField, PlayerNotice, PlayerPage, ui } from '@/player/ui';

const themes: Record<string, TranslationKey> = {
  ahlulbayt: 'themeAhlulbayt', 'orte-schreine': 'themePlaces', 'karbala-arbain': 'themeKarbala',
  'gebet-dua': 'themePrayer', 'koran-propheten': 'themeQuran', 'feste-alltag': 'themeFestivals',
};

type Connection = ReturnType<typeof useOnlineImposter>;

export default function OnlineImposterRoute() {
  const copy = usePlayerCopy();
  const { t } = useGameTranslation();
  const { account, ready } = usePlayerSession();
  const connection = useOnlineImposter();
  const { match, send, pending, error } = connection;
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const errorMessages = {
    auth: copy.authError, invalid: copy.invalid, players: copy.players, room: copy.roomError, full: copy.full,
    rate: copy.rate, name: copy.nameHint, catalog: t('noGameWords'), vote: copy.invalid, network: copy.network, setup: copy.setup,
  };
  const entryDisabled = !ready || pending || (!account && name.trim().length < 2);

  return (
    <PlayerPage title={t('brand')}>
      {!playerBackendConfigured ? <PlayerNotice>{copy.setup}</PlayerNotice> : (
        <>
          {!match ? (
            <>
              <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{copy.online}</Text>
              <Text style={ui.note}>{copy.onlineRules}</Text>
              <Text style={ui.note}>{copy.guestRules}</Text>
              {!account && <PlayerField label={copy.displayName} value={name} onChangeText={setName}
                maxLength={48} autoComplete="nickname" autoCapitalize="words" editable={!pending} />}
              <Button label={copy.create} disabled={entryDisabled}
                onPress={() => { void send('create', { p_name: name }); }} />
              <PlayerField label={copy.room} value={code} onChangeText={setCode} maxLength={8}
                editable={!pending} autoCapitalize="characters" autoCorrect={false} />
              <Button variant="secondary" label={copy.join} disabled={entryDisabled || !/^[a-f\d]{8}$/i.test(code.trim())}
                onPress={() => { void send('join', { p_name: name, p_value: code.trim() }); }} />
              <Button variant="link" label={copy.resume} disabled={!ready || pending} onPress={() => { void send('resume'); }} />
              <Link href="/games/shia-imposter" style={ui.linkText}>{copy.local}</Link>
            </>
          ) : <MatchView key={match.id} match={match} connection={connection} />}
          {pending && <PlayerNotice>{copy.loading}</PlayerNotice>}
          {error && <PlayerNotice>{errorMessages[error]}</PlayerNotice>}
        </>
      )}
    </PlayerPage>
  );
}

function MatchView({ match, connection }: { match: Match; connection: Connection }) {
  const copy = usePlayerCopy();
  const { t } = useGameTranslation();
  const { send, pending, reset } = connection;
  const [spies, setSpies] = useState(1);
  const [lastChance, setLastChance] = useState(false);
  const [pick, setPick] = useState<{ round: number; seat: number } | null>(null);
  const [guess, setGuess] = useState('');
  const [confirm, setConfirm] = useState(false);
  const findName = (seat: number | null) => match.players.find(player => player.seat === seat)?.name ?? '';
  const theme = match.theme ? themes[match.theme] : undefined;
  const over = match.stage === 'finished' || match.stage === 'aborted';
  const imposterCount = match.players.filter(player => player.spy).length;

  return (
    <>
      {match.stage === 'lobby' && (
        <>
          <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{copy.lobby}</Text>
          <Text style={ui.note}>{copy.share}</Text>
          <Text selectable style={styles.code}>{match.code}</Text>
          <View style={ui.row}>
            {match.players.map(player => <Text style={styles.member} key={player.seat}>{player.name}</Text>)}
          </View>
          {match.host ? (
            <>
              {match.players.length < 3 && <PlayerNotice>{copy.players}</PlayerNotice>}
              <Text style={ui.label}>{t('imposters')}</Text>
              <View style={ui.row}>
                {[1, 2, 3].map(count => (
                  <Button key={count} variant="step" label={String(count)} selected={count === spies}
                    disabled={pending || count > maxSpies(match.players.length)} onPress={() => setSpies(count)} />
                ))}
              </View>
              <Button variant="secondary" label={t('lastChance')} selected={lastChance}
                disabled={pending} onPress={() => setLastChance(previous => !previous)} />
              <Button label={copy.start} disabled={pending || match.players.length < 3}
                onPress={() => { void send('start', { p_spies: spies, p_last_chance: lastChance }); }} />
            </>
          ) : <PlayerNotice>{copy.waiting}</PlayerNotice>}
        </>
      )}
      {!over && match.stage !== 'lobby' && (
        <View style={styles.role}>
          <Text style={ui.label}>{copy.ownRole} · {match.spy ? t('imposter') : copy.group}</Text>
          {match.word && <Text style={ui.subheading}>{match.word}</Text>}
          {theme && <Text style={ui.note}>{t(theme)}</Text>}
          {!match.alive && <Text style={ui.note}>{copy.eliminated}</Text>}
        </View>
      )}
      {match.stage === 'clues' && (
        <>
          <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{copy.clues} {match.round}</Text>
          <Text style={ui.note}>{copy.starter} {findName(match.starter)}</Text>
          {match.host ? <Button label={copy.startVote} disabled={pending} onPress={() => { void send('begin_vote'); }} />
            : <PlayerNotice>{copy.waiting}</PlayerNotice>}
        </>
      )}
      {match.stage === 'vote' && (
        match.voted ? <PlayerNotice>{copy.voted}</PlayerNotice>
          : match.alive && (
            <>
              <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{copy.vote}</Text>
              {match.players.filter(player => player.alive && player.seat !== match.seat).map(player => (
                <Button key={player.seat} variant="option" label={player.name} disabled={pending}
                  selected={pick?.round === match.round && pick.seat === player.seat}
                  onPress={() => setPick({ round: match.round, seat: player.seat })} />
              ))}
              <Button label={copy.vote} disabled={pending || pick?.round !== match.round}
                onPress={() => { if (pick) void send('vote', { p_value: String(pick.seat) }); }} />
            </>
          )
      )}
      {(match.stage === 'out' || match.stage === 'tied') && (
        <>
          <PlayerNotice>{match.stage === 'tied' ? copy.tied : t('votedOut', { name: findName(match.out) })}</PlayerNotice>
          {match.stage === 'out' && <Text style={ui.note}>
            {t(match.players.find(player => player.seat === match.out)?.spy ? 'foundImposter' : 'knewWord')}
          </Text>}
          {match.host ? <Button label={copy.nextClues} disabled={pending} onPress={() => { void send('next_clues'); }} />
            : <PlayerNotice>{copy.waiting}</PlayerNotice>}
        </>
      )}
      {match.stage === 'guess' && (
        <>
          <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>{t('lastChance')}</Text>
          <PlayerNotice>{copy.guessWait}</PlayerNotice>
          {match.seat === match.out && (
            <>
              <PlayerField label={copy.guess} value={guess} onChangeText={setGuess} editable={!pending} maxLength={160} />
              <Button label={copy.guess} disabled={pending || !guess.trim()} onPress={() => { void send('guess', { p_value: guess }); }} />
            </>
          )}
        </>
      )}
      {match.stage === 'finished' && (
        <>
          <Text accessibilityRole="header" aria-level={2} style={ui.subheading}>
            {t(match.winner === 'group' ? 'groupWins' : imposterCount === 1 ? 'imposterWins' : 'impostersWin')}
          </Text>
          {match.rankPoints === 10 && <Text accessibilityLiveRegion="polite" style={ui.earned}>{copy.earned}</Text>}
          <Text style={ui.note}>{t('secretWord')} · {match.word}</Text>
          <Text style={ui.note}>{t(imposterCount === 1 ? 'imposter' : 'imposterTeam')} · {match.players.filter(player => player.spy).map(player => player.name).join(', ')}</Text>
          <Link href="/leaderboard" style={ui.linkText}>{copy.leaderboard}</Link>
        </>
      )}
      {match.stage === 'aborted' && <PlayerNotice>{copy.aborted}</PlayerNotice>}
      {over ? <Button variant="secondary" label={t('playAgain')} onPress={reset} />
        : confirm ? (
          <>
            <PlayerNotice>{copy.confirmAbort}</PlayerNotice>
            <View style={ui.row}>
              <Button variant="link" label={copy.abort} disabled={pending} onPress={() => { void send('abort'); }} />
              <Button variant="link" label={t('close')} disabled={pending} onPress={() => setConfirm(false)} />
            </View>
          </>
        ) : <Button variant="link" label={copy.abort} disabled={pending} onPress={() => setConfirm(true)} />}
    </>
  );
}

const styles = StyleSheet.create({
  code: {
    color: palette.ink, fontSize: 28, fontWeight: '800', letterSpacing: 4, alignSelf: 'flex-start', writingDirection: 'ltr',
  },
  member: { backgroundColor: palette.gold, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, color: palette.ink },
  role: { backgroundColor: palette.mint, borderRadius: 16, gap: 5, padding: 14 },
});
