import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useCallback, useEffect, useRef, useState, type ComponentProps, type ComponentRef } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/game/icons';
import { levelLabels, useGameTranslation } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Button, ClickSound, gameFonts } from '@/game/ui';
import { shiaQuizLogo } from '@/games/catalog';
import { ErklaersSettings } from '@/games/erklaers/settings';
import { canPlayGame, useGameStatus } from '@/games/status';

import { avatarArt, night, wordmark } from './art';
import { quizConfigured, useDuel } from './connection';
import { useQuizCopy } from './copy';
import { MatchLine, Pet, QuestionCard, QuizButton, QuizHeading, QuizLanguage, QuizNote, Recap, Scoreboard, TopicArt, useQuizDisplay } from './play';
import { quizColors as colors, quizStyles as styles } from './style';
import type { Avatar, Duel } from './types';

type Connection = ReturnType<typeof useDuel>;

function roomCode(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) - (digit < '۰' ? 0x660 : 0x6f0)))
    .replace(/[^0-9]/g, '').slice(0, 6);
}

function Motif({ icon = 'vote' }: { icon?: IconName }) {
  return (
    <View aria-hidden style={styles.motif}>
      <View style={styles.motifLine} />
      <Icon name={icon} size={29} color={colors.gold} />
      <View style={styles.motifLine} />
    </View>
  );
}

function EntryField({ icon, ...props }: ComponentProps<typeof TextInput> & { icon: IconName }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputWrap, focused && styles.inputFocused]}>
      <Icon name={icon} size={19} color={colors.muted} />
      <TextInput {...props} placeholderTextColor="#A1B8CE"
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={[styles.input, props.style]} />
    </View>
  );
}

function Entry({ initialCode, connection }: { initialCode: string; connection: Connection }) {
  const { direction, rtl } = useGameTranslation();
  const q = useQuizCopy();
  const { width } = useWindowDimensions();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<Avatar>('lion');
  const [code, setCode] = useState(initialCode);
  const [joining, setJoining] = useState(initialCode.length === 6);
  const createKey = useRef<string | null>(null);
  const { pending, clearError } = connection;
  const petSize = width >= 440 ? 54 : 44;
  const validName = Array.from(name.trim()).length >= 3;
  const submit = () => {
    if (pending || !validName || (joining && code.length !== 6)) return;
    if (joining) void connection.enter({ action: 'join', value: code, avatar, name });
    else {
      createKey.current ??= String(Date.now());
      void connection.enter({ action: 'create', value: createKey.current, avatar, name });
    }
  };
  return (
    <>
      <View style={styles.spacer}>
        <Motif />
        <QuizHeading center>{joining ? q.joinDuel : q.privateDuel}</QuizHeading>
        <View style={styles.meta}>
          {([[q.playersMeta, 'users'], [q.questionsMeta, 'book'], [q.timeMeta, 'clock']] as const).map(([text, icon], index) => (
            <Fragment key={icon}>
              {index > 0 && <View aria-hidden style={styles.divider} />}
              <View style={styles.metaItem}>
                <Icon name={icon} size={16} color={colors.turquoise} />
                <QuizNote muted>{text}</QuizNote>
              </View>
            </Fragment>
          ))}
        </View>
      </View>
      <View style={styles.spacer}>
        <Text style={styles.label}>{q.nickname}</Text>
        <EntryField icon="edit" value={name} onChangeText={value => {
          createKey.current = null; clearError(); setName(value);
        }} accessibilityLabel={q.nickname} autoCorrect={false} autoComplete="nickname" autoCapitalize="words"
          maxLength={20} editable={!pending} placeholder={q.nicknameHint}
          returnKeyType={joining ? 'done' : 'go'} onSubmitEditing={submit}
          style={[{ writingDirection: direction }, rtl && styles.rtl]} />
      </View>
      <View style={styles.spacer} role="group" accessibilityLabel={q.avatarPrompt}>
        <Text style={styles.label}>{q.avatarPrompt}</Text>
        <View style={styles.choices}>
          {(Object.keys(avatarArt) as Avatar[]).map(animal => {
            const selected = animal === avatar;
            return (
              <Button key={animal} variant="tool" selected={selected} label={q[animal]} disabled={pending}
                style={[styles.avatarChoice, { width: petSize, height: petSize }, selected && styles.avatarSelected]}
                onPress={() => { createKey.current = null; setAvatar(animal); }}>
                <Pet avatar={animal} size={petSize - 5} />
                {selected && <View aria-hidden style={styles.avatarTick}><Icon name="check" size={11} color={colors.navy} /></View>}
              </Button>
            );
          })}
        </View>
      </View>
      {joining && (
        <View style={styles.spacer}>
          <Text style={styles.label}>{q.duelCode}</Text>
          <EntryField icon="lock" accessibilityLabel={q.duelCode} value={code}
            onChangeText={value => { clearError(); setCode(roomCode(value)); }}
            keyboardType="number-pad" autoComplete="off" editable={!pending}
            placeholder="000000" style={styles.ltrField} onSubmitEditing={submit} />
        </View>
      )}
      <View style={styles.actions}>
        <QuizButton icon={joining ? 'users' : 'vote'} label={joining ? q.joinDuel : q.createDuel}
          disabled={pending || !validName || (joining && code.length !== 6)} onPress={submit} />
        <QuizButton tone={joining ? 'plain' : 'secondary'} icon={joining ? undefined : 'lock'}
          label={joining ? q.back : q.withCode} disabled={pending}
          onPress={() => { clearError(); setJoining(!joining); }} />
        {connection.canResume && <QuizButton tone="plain" icon="replay" disabled={pending}
          label={q.lastDuel} onPress={() => { void connection.resume(); }} />}
      </View>
    </>
  );
}

function invitationLink(code: string) {
  if (Platform.OS === 'web') {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('code', code);
    return url.toString();
  }
  if (__DEV__) return Linking.createURL('games/quizduell', { queryParams: { code } });
  return `https://hadi-elali.github.io/bufibgames/games/quizduell?code=${code}`;
}

function Lobby({ duel }: { duel: Duel }) {
  const q = useQuizCopy();
  const [copy, setCopy] = useState<'inviteCopied' | 'codeCopied' | 'copyFailed' | null>(null);
  const share = async (link: boolean) => {
    const url = invitationLink(duel.code);
    try {
      if (Platform.OS !== 'web') {
        await Share.share({ message: link ? `SHIA QUIZ by BufiB · ${duel.code}\n${url}` : duel.code });
      } else if (link && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: 'SHIA QUIZ by BufiB', url });
      } else {
        await navigator.clipboard.writeText(link ? url : duel.code);
        setCopy(link ? 'inviteCopied' : 'codeCopied');
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setCopy('copyFailed');
    }
  };
  return (
    <>
      <MatchLine duel={duel} />
      <QuizHeading center>{q.lobbyTitle}</QuizHeading>
      <QuizNote center muted>{q.waitingJoin}</QuizNote>
      <QuizButton tone="secondary" label={`${q.copyCode} · ${duel.code}`} style={styles.roomCode} onPress={() => { void share(false); }}>
        <QuizNote muted center>{q.duelCode}</QuizNote>
        <Text selectable style={styles.codeDigits}>{duel.code.slice(0, 3)} {duel.code.slice(3)}</Text>
      </QuizButton>
      <QuizButton icon="users" label={q.invite} onPress={() => { void share(true); }} />
      <QuizNote center accent live>{copy ? q[copy] : q.lobbyWaiting}</QuizNote>
      {copy === 'copyFailed' && <Text selectable style={styles.text}>{invitationLink(duel.code)}</Text>}
      <QuizNote muted center>{q.lobbyExpiry}</QuizNote>
    </>
  );
}

function DuelIntro({ duel, done }: { duel: Duel; done: () => void }) {
  const q = useQuizCopy();
  useEffect(() => {
    const timer = setTimeout(done, 4000);
    return () => clearTimeout(timer);
  }, [done]);
  const first = duel.members.find(member => member.seat === (duel.starter ?? duel.chooser));
  return (
    <>
      <Motif />
      <MatchLine duel={duel} intro />
      <QuizHeading center>{first?.seat === duel.seat ? q.youFirst : `${first?.name ?? q.opponent} ${q.theyFirst}`}</QuizHeading>
      <QuizNote center muted>{q.introNote}</QuizNote>
      <QuizButton tone="secondary" label={q.next} onPress={done} />
    </>
  );
}

function CategoryChoice({ duel, disabled, confirm }: { duel: Duel; disabled: boolean; confirm: (id: string) => void }) {
  const { q, number, label, roundName } = useQuizDisplay();
  const [picked, setPicked] = useState<string | null>(null);
  const stacked = useWindowDimensions().fontScale > 1.24;
  return (
    <>
      <QuizNote accent muted center>{roundName(duel.round)} / {number.format(5)}</QuizNote>
      <QuizHeading center>{q.chooseCategory}</QuizHeading>
      <QuizNote muted center>{q.chooseIntro}</QuizNote>
      <View style={stacked ? styles.spacer : styles.answerRow}>
        {duel.topics.map(topic => (
          <Button key={topic.id} variant="secondary" label={label(topic.labels)} disabled={disabled}
            selected={picked === topic.id} onPress={() => setPicked(topic.id)}
            style={[styles.topic, stacked && { flex: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
              picked === topic.id && styles.avatarSelected]}>
            {!stacked && <TopicArt id={topic.id} />}
            <Text style={[styles.label, styles.center]}>{label(topic.labels)}</Text>
          </Button>
        ))}
      </View>
      <QuizButton icon="check" label={q.confirmCategory} disabled={disabled || !picked}
        onPress={() => { if (picked) confirm(picked); }} />
      <MatchLine duel={duel} compact />
    </>
  );
}

function DuelContent({ connection }: { connection: Connection }) {
  const { t } = useGameTranslation();
  const { q, number, label, roundName } = useQuizDisplay();
  const { duel: clocked, send, pending, recap } = connection;
  const [introDone, setIntroDone] = useState(false);
  const [reviewRound, setReviewRound] = useState<number | null>(null);
  const dismissIntro = useCallback(() => setIntroDone(true), []);
  if (!clocked) return null;
  const duel = clocked.state;
  const disabled = pending || connection.offline;
  const turn = duel.members.find(member => member.seat === duel.chooser);
  const ownTurn = duel.chooser === duel.seat;
  if (duel.stage === 'closed') {
    return <>
      <Motif icon="close" />
      <QuizHeading center>{q[duel.closedBy === duel.seat ? 'youClosed' : 'theyClosed']}</QuizHeading>
      <QuizButton label={q.home} onPress={connection.leave} />
    </>;
  }
  if (duel.stage === 'lobby') return <Lobby key={duel.room} duel={duel} />;
  if (duel.stage === 'choose' && duel.round === 1 && !introDone) {
    return <DuelIntro duel={duel} done={dismissIntro} />;
  }
  if (duel.stage === 'choose' && ownTurn) {
    return <CategoryChoice key={duel.round} duel={duel} disabled={disabled} confirm={id => { void send('choose', id); }} />;
  }
  if (duel.stage === 'finished') {
    if (recap?.duel === duel.duel && reviewRound !== null) {
      return <Recap key={reviewRound} cards={recap.cards} initialRound={reviewRound} language={duel.language} back={() => setReviewRound(null)} />;
    }
    const showReview = (round: number) => {
      if (disabled) return;
      setReviewRound(round);
      if (!recap) void send('recap');
    };
    const lead = duel.ownScore.points - duel.otherScore.points;
    const otherWantsRematch = duel.members.some(member => member.seat !== duel.seat && member.rematch);
    return (
      <>
        <Motif icon={lead === 0 ? 'hands' : 'flag'} />
        <QuizHeading center gold={lead > 0}>{lead === 0 ? q.draw : lead > 0 ? q.win : q.loss}</QuizHeading>
        <Scoreboard duel={duel} onReview={showReview} />
        <QuizButton label={q.reviewAll} icon="book" disabled={disabled} onPress={() => showReview(0)} />
        {duel.rematch && <QuizNote center live>{q.rematchWaiting}</QuizNote>}
        <QuizButton tone="secondary" icon="replay" disabled={disabled}
          label={duel.rematch ? q.undoRematch : otherWantsRematch ? q.acceptRematch : q.rematch}
          onPress={() => { void send('rematch', duel.rematch ? 'off' : 'on'); }} />
        <QuizButton tone="plain" label={q.home} onPress={connection.leave} />
      </>
    );
  }
  if (duel.phase === 'question' || duel.phase === 'reveal') {
    return <QuestionCard key={duel.position} duel={duel} deadline={clocked.deadline} disabled={disabled}
      answer={option => { void send('answer', option); }} next={() => { void send('next'); }} />;
  }
  if (duel.phase === 'start') {
    const gold = duel.position === 15;
    const final = duel.round === 5;
    return (
      <>
        <QuizNote muted accent center>{gold ? `${q.question} ${number.format(15)} / ${number.format(15)}`
          : `${roundName(duel.round)} / ${number.format(5)}`}</QuizNote>
        <TopicArt large id={duel.currentTopicId} />
        <QuizHeading center gold={gold}>{gold ? q.gold : duel.currentTopic ? label(duel.currentTopic) : q.finale}</QuizHeading>
        {!final && <View style={styles.meta}>
          {levelLabels.map((level, index) => <QuizNote muted key={level}>{number.format(index + 1)} · {t(level)}</QuizNote>)}
        </View>}
        <QuizNote muted center>{gold ? `${q.goldNote} ${q.goldPoints}` : final ? q.finalIntro : q.roundIntro}</QuizNote>
        <QuizLanguage language={duel.language} />
        <QuizButton icon="play" tone={gold ? 'gold' : 'primary'} disabled={disabled}
          label={gold ? q.openGold : final ? q.openFinale : q.startRound} onPress={() => { void send('open'); }} />
        <MatchLine duel={duel} compact />
      </>
    );
  }

  const opening = duel.stage === 'choose';
  const action = duel.boardAction ?? (duel.round === 5 ? 'result' : 'wait');
  const actionLabel = action === 'choose' ? q.toCategory : action === 'finale' ? q.toFinale : action === 'continue' ? q.toNextRound : q.readyNow;
  const status = opening || (turn && action === 'wait') ? `${turn?.name ?? q.opponent} ${q.choosing}`
    : action === 'result' ? q.waitingEnd : duel.ready ? q.readyHint
      : action !== 'wait' || duel.bothOnBoard ? q.continueRound : q.waitingRound;
  return (
    <>
      <QuizHeading center>{q.duelBoard}</QuizHeading>
      <QuizNote muted accent center live>{status}</QuizNote>
      {opening ? <MatchLine duel={duel} /> : <Scoreboard duel={duel} />}
      {!opening && action !== 'result' && <QuizButton tone={duel.ready ? 'secondary' : 'primary'} icon={duel.ready ? 'close' : 'check'}
        disabled={disabled} label={duel.ready ? q.unready : actionLabel}
        onPress={() => { void send('ready', duel.ready ? 'off' : 'on'); }} />}
    </>
  );
}

export function ShiaQuizScreen() {
  const { t, direction, webLocale, language } = useGameTranslation();
  const q = useQuizCopy();
  const { session, setSession } = useGameSession();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const invite = roomCode(typeof code === 'string' ? code : '');
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const status = useGameStatus('quizduell');
  const playable = canPlayGame(status);
  const [dialog, setDialog] = useState<'rules' | 'settings' | 'menu' | 'leave' | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const sound = session?.config.sound ?? true;
  const playSound = useGameSound();
  const click = useCallback((strong?: boolean) => { if (sound) playSound(strong); }, [playSound, sound]);
  const connection = useDuel(playable && quizConfigured);
  const { send, offline } = connection;
  const duel = connection.duel?.state;
  const question = duel?.stage === 'round' && duel.phase === 'question' ? duel.card : null;
  const activeQuestion = question !== null;
  const step = duel ? `${duel.room}:${duel.duel}:${duel.stage}:${duel.phase}:${duel.round}:${duel.position}` : 'entry';
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [step]);
  useEffect(() => {
    if (!question || question.seen || offline) return;
    const frame = requestAnimationFrame(() => { void send('seen'); });
    return () => cancelAnimationFrame(frame);
  }, [offline, question, send]);

  const message = connection.offline ? q.reconnect : connection.err === 'name' ? q.nameHint
    : connection.err ? q[connection.err] : null;
  const displayDialog = activeQuestion && dialog === 'rules' ? null : dialog;
  const welcome = !duel || duel.stage === 'lobby';
  const wide = width >= 760;
  const wideWelcome = welcome && wide;
  const heroHeight = wide ? Math.min(height * .47, width * .37, 390) : Math.max(148, Math.min(height * .26, 245));
  const gold = duel?.stage === 'round' && duel.position === 15 && duel.phase !== 'board';
  const closeDialog = () => setDialog(null);

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <Image source={night} aria-hidden contentFit="cover" contentPosition={welcome && !wide ? { left: '24%', top: 0 } : { left: '27%', top: '48%' }}
          style={[styles.scene, welcome && !wide && { height: heroHeight * 2.45 }]} />
        <LinearGradient pointerEvents="none" style={[StyleSheet.absoluteFill, welcome && !wide && { height: heroHeight * 2.45 }]}
          colors={welcome ? wide ? ['#03112A00', '#03112A44'] : ['#03112A00', '#03112A22', colors.navy]
            : ['#03112A50', '#03112AB8']} />
        <ScrollView ref={scroll} aria-hidden={!!displayDialog} accessibilityElementsHidden={!!displayDialog}
          importantForAccessibility={displayDialog ? 'no-hide-descendants' : 'auto'} keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 10, paddingBottom: insets.bottom + 22,
            paddingLeft: insets.left + (wide ? 26 : 12), paddingRight: insets.right + (wide ? 26 : 12),
          }]}>
          <View style={[styles.page, welcome && !wide && { gap: 7 }]}>
            <View style={styles.toolbar}>
              {welcome ? <QuizButton tone="tool" label={t('allGames')} onPress={() => router.dismissTo('/')} /> : (
                <View style={styles.brand}>
                  <Image source={shiaQuizLogo} contentFit="contain" aria-hidden style={styles.logo} />
                  <View>
                    <Text accessibilityRole="header" aria-level={1} style={styles.brandTitle}>SHIA <Text style={styles.accent}>QUIZ</Text></Text>
                    <Text style={styles.brandCredit}>by BufiB</Text>
                  </View>
                </View>
              )}
              <View style={styles.toolbarButtons}>
                {!activeQuestion && <QuizButton tone="tool" label={t('rules')} icon="book" iconOnly={!wide} onPress={() => setDialog('rules')} />}
                {welcome && <QuizButton tone="tool" label={t('settings')} icon="gear" iconOnly disabled={!session}
                  onPress={() => setDialog('settings')} />}
                {duel && duel.stage !== 'closed' && duel.stage !== 'finished' && <QuizButton tone="tool" label={q.duelMenu}
                  icon="menu" iconOnly onPress={() => setDialog('menu')} />}
              </View>
            </View>
            <View style={[styles.stage, welcome && !wide && { justifyContent: 'flex-start', gap: 6 }, wideWelcome && styles.welcomeWide]}>
              {welcome && <View style={[styles.heroSpace, wideWelcome && styles.heroWide,
                { height: heroHeight, width: wideWelcome ? undefined : Math.min(width - 28, heroHeight * 1.02) }]}>
                <Image source={wordmark} accessible accessibilityRole="image" accessibilityLabel={t('quizDuel')}
                  contentFit="contain" style={styles.hero} />
              </View>}
              <View style={[styles.panel, wide && styles.panelWide, wideWelcome && { width: '43%' },
                welcome && styles.panelWelcome, duel?.stage === 'finished' && styles.panelResult, gold && styles.goldPanel]}>
                <LinearGradient pointerEvents="none" style={StyleSheet.absoluteFill} colors={['#123556', '#0A2240', '#061832']} />
                {message && <Text role="alert" style={styles.notice}>{message}</Text>}
                {status === 'loading' || !session || (!fontsLoaded && !fontError) ? <QuizNote center live>{q.loading}</QuizNote>
                  : !playable ? <QuizNote center>{q.unavailable}</QuizNote>
                  : !quizConfigured ? <QuizNote center>{q.setup}</QuizNote>
                  : duel ? <DuelContent key={`${duel.room}:${duel.duel}`} connection={connection} />
                  : <Entry key={invite} initialCode={invite} connection={connection} />}
                {duel?.demo && !activeQuestion && <QuizNote center muted>{q.demo}</QuizNote>}
              </View>
            </View>
          </View>
        </ScrollView>
        {displayDialog === 'rules' && (
          <Sheet title={t('rules')} onClose={closeDialog}
            footer={<Button label={t('understood')} icon="check" onPress={closeDialog} />}>
            <View style={styles.spacer}>
              {[q.rules1, q.rules2, q.rules3, q.demo].map(rule => <Text key={rule} style={{ color: '#193D3A', fontSize: 16, lineHeight: 23 }}>{rule}</Text>)}
            </View>
          </Sheet>
        )}
        {displayDialog === 'settings' && (
          <ErklaersSettings initial={{ language, sound }} onClose={closeDialog} onSave={values => {
            setSession(current => current && {
              ...current, language: values.language, config: { ...current.config, sound: values.sound },
            });
            closeDialog();
          }} />
        )}
        {(displayDialog === 'menu' || displayDialog === 'leave') && (
          <Sheet title={q.duelMenu} onClose={closeDialog}>
            <View style={styles.actions}>
              <Text style={{ color: '#193D3A', fontSize: 16, lineHeight: 23 }}>
                {displayDialog === 'leave' ? q.leaveConfirm : q.continueLaterNote}
              </Text>
              <Button label={q.stay} onPress={closeDialog} />
              {displayDialog === 'menu' && <Button variant="secondary" label={q.continueLater} onPress={() => { closeDialog(); connection.leave(); }} />}
              <Button variant="link" label={displayDialog === 'leave' ? q.leaveYes : q.leaveDuel}
                disabled={offline || connection.pending} onPress={() => {
                  if (displayDialog === 'menu') setDialog('leave');
                  else { closeDialog(); void send('leave'); }
                }} />
            </View>
          </Sheet>
        )}
      </View>
    </ClickSound.Provider>
  );
}
