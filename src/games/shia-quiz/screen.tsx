import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { useGameTranslation } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Sheet } from '@/game/sheet';
import { useGameSound } from '@/game/sound';
import { Board, Button, ClickSound, gameFonts } from '@/game/ui';
import { shiaQuizLogo } from '@/games/catalog';
import { ErklaersSettings } from '@/games/erklaers/settings';
import { canPlayGame, useGameStatus } from '@/games/status';

import { quizConfigured, useDuel } from './connection';
import { useQuizCopy } from './copy';
import { MemberNames, QuestionCard, QuizHeading, QuizLanguage, QuizNote, Recap, Scoreboard } from './play';
import { quizColors, quizStyles as styles } from './style';
import { avatars, type Avatar, type Duel } from './types';

type Connection = ReturnType<typeof useDuel>;

function roomCode(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) - (digit < '۰' ? 0x660 : 0x6f0)))
    .replace(/[^0-9]/g, '').slice(0, 6);
}

function Entry({ initialCode, connection }: { initialCode: string; connection: Connection }) {
  const { direction, rtl } = useGameTranslation();
  const q = useQuizCopy();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<Avatar>('lion');
  const [code, setCode] = useState(initialCode);
  const createKey = useRef<string | null>(null);
  const pending = connection.pending;
  return (
    <>
      {connection.canResume && <Button variant="secondary" icon="replay" disabled={pending}
        label={q.resume} onPress={() => { void connection.resume(); }} />}
      <View style={styles.spacer}>
        <QuizNote>{q.name}</QuizNote>
        <TextInput value={name} onChangeText={value => { createKey.current = null; setName(value); }}
          accessibilityLabel={q.name} autoCorrect={false} autoComplete="nickname" maxLength={20} editable={!pending}
          placeholder={q.nameHint} placeholderTextColor={palette.muted}
          style={[styles.input, { writingDirection: direction }, rtl && styles.rtl]} />
      </View>
      <View style={styles.spacer} role="group" accessibilityLabel={q.avatar}>
        <QuizNote>{q.avatar}</QuizNote>
        <View style={styles.row}>
          {(Object.keys(avatars) as Avatar[]).map(animal => (
            <Button key={animal} variant="secondary" selected={animal === avatar} label={q[animal]}
              disabled={pending} style={styles.avatar} onPress={() => { createKey.current = null; setAvatar(animal); }}>
              <Text style={styles.avatarIcon}>{avatars[animal]}</Text>
            </Button>
          ))}
        </View>
      </View>
      <Button icon="plus" label={q.create} disabled={pending} onPress={() => {
        createKey.current ??= String(Date.now());
        void connection.enter({ action: 'create', value: createKey.current, avatar, name });
      }} />
      <View style={styles.spacer}>
        <QuizNote>{q.roomCode}</QuizNote>
        <TextInput accessibilityLabel={q.roomCode} value={code} onChangeText={value => setCode(roomCode(value))}
          keyboardType="number-pad" autoComplete="off" editable={!pending}
          placeholder={q.codeHint} placeholderTextColor={palette.muted} style={[styles.input, styles.ltrField]} />
      </View>
      <Button variant={initialCode ? 'primary' : 'secondary'} icon="users" disabled={pending || code.length !== 6}
        label={q.join} onPress={() => { void connection.enter({ action: 'join', value: code, avatar, name }); }} />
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
  const [copy, setCopy] = useState<'copied' | 'copyFailed' | null>(null);
  const copyLink = async () => {
    const url = invitationLink(duel.code);
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(url);
        setCopy('copied');
      } else {
        await Share.share({ message: `SHIA QUIZ by BufiB · ${duel.code}\n${url}` });
      }
    } catch {
      setCopy('copyFailed');
    }
  };
  return (
    <>
      <QuizHeading>{q.lobby}</QuizHeading>
      <MemberNames duel={duel} />
      <QuizNote live>{q.waitingJoin}</QuizNote>
      <QuizLanguage language={duel.language} />
      <QuizNote muted>{q.roomCode}</QuizNote>
      <Text selectable style={styles.roomCode}>{duel.code}</Text>
      <Button variant="secondary" label={Platform.OS === 'web' ? q.copy : q.share}
        onPress={() => { void copyLink(); }} />
      {copy && <QuizNote live>{q[copy]}</QuizNote>}
      {copy === 'copyFailed' && <Text selectable style={[styles.text, styles.ltrField]}>{invitationLink(duel.code)}</Text>}
    </>
  );
}

function DuelContent({ connection }: { connection: Connection }) {
  const q = useQuizCopy();
  const { language } = useGameTranslation();
  const number = new Intl.NumberFormat(language);
  const { duel: clocked, send, pending, recap } = connection;
  const [hiddenRecap, setHiddenRecap] = useState(false);
  if (!clocked) return null;
  const duel = clocked.state;
  const disabled = pending || connection.offline;
  const turn = duel.members.find(member => member.seat === duel.chooser);
  const label = (labels: NonNullable<Duel['currentTopic']>) => labels[language] ?? labels.de;
  if (duel.stage === 'lobby') return <Lobby key={duel.room} duel={duel} />;
  if (duel.stage === 'choose') {
    return (
      <>
        <QuizNote muted>{`${q.round} ${number.format(duel.round)} / ${number.format(4)}`}</QuizNote>
        <QuizHeading>{duel.chooser === duel.seat ? q.choose : `${turn?.name ?? q.opponent} ${q.choosing}`}</QuizHeading>
        <MemberNames duel={duel} />
        {duel.topics.map(topic => (
          <Button key={topic.id} variant="secondary" label={label(topic.labels)}
            disabled={duel.chooser !== duel.seat || disabled} onPress={() => { void send('choose', topic.id); }} />
        ))}
      </>
    );
  }
  if (duel.stage === 'finished') {
    if (recap?.duel === duel.duel && !hiddenRecap) {
      return <Recap cards={recap.cards} language={duel.language} back={() => setHiddenRecap(true)} />;
    }
    const lead = duel.ownScore.points - duel.otherScore.points;
    const otherWantsRematch = duel.members.some(member => member.seat !== duel.seat && member.rematch);
    return (
      <>
        <QuizNote muted>{q.result}</QuizNote>
        <QuizHeading>{lead === 0 ? q.draw : lead > 0 ? q.win : q.loss}</QuizHeading>
        <Scoreboard duel={duel} />
        <Button label={q.recap} icon="book" disabled={disabled} onPress={() => {
          setHiddenRecap(false);
          if (!recap) void send('recap');
        }} />
        {duel.rematch && <QuizNote live>{q.rematchWaiting}</QuizNote>}
        <Button variant="secondary" icon="replay" disabled={disabled}
          label={duel.rematch ? q.undoRematch : otherWantsRematch ? q.acceptRematch : q.rematch}
          onPress={() => { void send('rematch', duel.rematch ? 'off' : 'on'); }} />
      </>
    );
  }
  if (duel.phase === 'question' || duel.phase === 'reveal') {
    return <QuestionCard duel={duel} deadline={clocked.deadline} disabled={disabled}
      answer={option => { void send('answer', option); }} next={() => { void send('next'); }} />;
  }
  if (duel.phase === 'start') {
    const gold = duel.position === 15;
    return (
      <>
        <QuizNote muted>{duel.round === 5 ? q.finale : `${q.round} ${number.format(duel.round)}`}</QuizNote>
        <QuizHeading>{gold ? q.gold : duel.currentTopic ? label(duel.currentTopic) : q.finale}</QuizHeading>
        {gold && <QuizNote>{q.goldNote}</QuizNote>}
        <QuizLanguage language={duel.language} />
        <QuizNote>{q.startNote}</QuizNote>
        <Button icon="play" disabled={disabled} label={gold ? q.openGold : duel.round === 5 ? q.openFinale : q.open}
          onPress={() => { void send('open'); }} />
      </>
    );
  }
  return (
    <>
      <QuizHeading>{q.overview}</QuizHeading>
      <Scoreboard duel={duel} />
      <QuizNote live>{duel.round === 5 ? q.waitingEnd : duel.ready ? q.waitingReady : duel.bothOnBoard ? q.continueRound : q.waitingRound}</QuizNote>
      {duel.round < 5 && <Button variant={duel.ready ? 'secondary' : 'primary'} icon={duel.ready ? 'close' : 'check'}
        disabled={disabled} label={duel.ready ? q.unready : q.ready} onPress={() => { void send('ready', duel.ready ? 'off' : 'on'); }} />}
    </>
  );
}

export function ShiaQuizScreen() {
  const { t, direction, rtl, webLocale, language } = useGameTranslation();
  const q = useQuizCopy();
  const { session, setSession } = useGameSession();
  const insets = useSafeAreaInsets();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const invite = roomCode(typeof code === 'string' ? code : '');
  const [fontsLoaded, fontError] = useFonts(gameFonts);
  const status = useGameStatus('quizduell');
  const playable = canPlayGame(status);
  const [dialog, setDialog] = useState<'rules' | 'settings' | null>(null);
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
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step]);
  const gold = duel?.stage === 'round' && duel.position === 15 && duel.phase !== 'board';

  useEffect(() => {
    if (!question || question.seen || offline) return;
    const frame = requestAnimationFrame(() => { void send('seen'); });
    return () => cancelAnimationFrame(frame);
  }, [offline, question, send]);

  const message = connection.offline ? q.reconnect : connection.err === 'name' ? q.nameHint
    : connection.err ? q[connection.err] : null;
  const displayDialog = activeQuestion ? null : dialog;

  return (
    <ClickSound.Provider value={click}>
      <View {...webLocale} style={[styles.screen, { direction }]}>
        <StatusBar style="light" />
        <LinearGradient colors={[quizColors.navy, quizColors.navyLight]} style={StyleSheet.absoluteFill} />
        <ScrollView ref={scroll} aria-hidden={!!displayDialog} accessibilityElementsHidden={!!displayDialog}
          importantForAccessibility={displayDialog ? 'no-hide-descendants' : 'auto'} keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scroll, {
            paddingTop: insets.top + 13, paddingBottom: insets.bottom + 27,
            paddingLeft: insets.left + 15, paddingRight: insets.right + 15,
          }]}>
          <View style={styles.page}>
            <View style={styles.toolbar}>
              <Button variant="tool" label={t('allGames')} style={styles.toolbarText} onPress={() => router.dismissTo('/')} />
              <View style={styles.buttonRow}>
                <Button variant="tool" label={t('rules')} icon="book" iconOnly disabled={activeQuestion}
                  onPress={() => setDialog('rules')} />
                <Button variant="tool" label={t('settings')} icon="gear" iconOnly disabled={!session || activeQuestion}
                  onPress={() => setDialog('settings')} />
              </View>
            </View>
            <View style={styles.brand}>
              <Image source={shiaQuizLogo} contentFit="contain" aria-hidden
                style={[styles.logo, !duel && styles.largeLogo]} />
              <View style={styles.brandText}>
                <Text accessibilityRole="header" aria-level={1} style={[styles.brandTitle, rtl && styles.rtl]}>{t('quizDuel')}</Text>
                {!duel && <Text style={[styles.brandSubtitle, rtl && styles.rtl]}>{q.subtitle}</Text>}
              </View>
            </View>
            {duel?.demo && <Text style={[styles.badge, rtl && styles.rtl]}>{q.demo}</Text>}
            <Board border={1} style={[styles.panel, gold && styles.goldPanel]}>
              {message && <Text role="alert" style={styles.notice}>{message}</Text>}
              {status === 'loading' || !session || (!fontsLoaded && !fontError) ? <QuizNote live>{q.loading}</QuizNote>
                : !playable ? <QuizNote>{q.unavailable}</QuizNote>
                : !quizConfigured ? <QuizNote>{q.setup}</QuizNote>
                : duel ? <DuelContent key={`${duel.room}:${duel.duel}`} connection={connection} />
                : <Entry key={invite} initialCode={invite} connection={connection} />}
            </Board>
            {duel && !activeQuestion && (
              <Button variant="secondary" label={q.entry} onPress={connection.leave} />
            )}
          </View>
        </ScrollView>
        {displayDialog === 'rules' && (
          <Sheet title={t('rules')} onClose={() => setDialog(null)}
            footer={<Button label={t('understood')} icon="check" onPress={() => setDialog(null)} />}>
            <View style={styles.spacer}>
              {[q.rules1, q.rules2, q.rules3].map(rule => <QuizNote key={rule}>{rule}</QuizNote>)}
            </View>
          </Sheet>
        )}
        {displayDialog === 'settings' && (
          <ErklaersSettings initial={{ language, sound }} onClose={() => setDialog(null)} onSave={values => {
            setSession(current => current && {
              ...current, language: values.language, config: { ...current.config, sound: values.sound },
            });
            setDialog(null);
          }} />
        )}
      </View>
    </ClickSound.Provider>
  );
}
