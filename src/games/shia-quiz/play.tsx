import { useEffect, useState } from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';

import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/game/icons';
import { languages, levelLabels, useGameTranslation } from '@/game/i18n';
import { Button } from '@/game/ui';

import { useQuizCopy } from './copy';
import { quizColors, quizStyles as styles } from './style';
import { avatars, type Duel, type Labels, type RecapCard, type ReviewCard, type Score } from './types';

export function QuizHeading({ children }: { children: string }) {
  const { rtl } = useGameTranslation();
  return <Text accessibilityRole="header" aria-level={2} style={[styles.heading, rtl && styles.rtl]}>{children}</Text>;
}

export function QuizNote({ children, muted = false, live = false }: { children: string; muted?: boolean; live?: boolean }) {
  const { rtl } = useGameTranslation();
  return <Text aria-live={live ? 'polite' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined}
    style={[muted ? styles.muted : styles.text, rtl && styles.rtl]}>{children}</Text>;
}

function useQuizDisplay() {
  const { language } = useGameTranslation();
  const q = useQuizCopy();
  const number = new Intl.NumberFormat(language);
  const label = (labels: Labels) => labels[language] ?? labels.de;
  return { q, number, label, roundName: (round: number) => round === 5 ? q.finale : `${q.round} ${number.format(round)}` };
}

export function MemberNames({ duel }: { duel: Duel }) {
  return (
    <View style={styles.row}>
      {duel.members.map(member => (
        <View key={member.seat} style={styles.player}>
          <Text style={styles.playerName}>{avatars[member.avatar]} {member.name}</Text>
        </View>
      ))}
    </View>
  );
}

function ScorePanel({ name, score, final, wins }: { name: string; score: Score; final: boolean; wins: number }) {
  const { language, rtl } = useGameTranslation();
  const { q, number, label } = useQuizDisplay();
  const pct = new Intl.NumberFormat(language, { style: 'percent' });
  const metric = (labelText: string, value: number) => `${labelText} ${number.format(value)}`;
  return (
    <View style={styles.player}>
      <Text style={[styles.playerName, rtl && styles.rtl]}>{name}</Text>
      <Text style={[styles.score, rtl && styles.rtl]}>{metric(q.points, score.points)}</Text>
      <Text style={[styles.compactText, rtl && styles.rtl]}>{metric(q.hits, score.correct)} / {number.format(score.played)}</Text>
      <Text style={[styles.compactText, rtl && styles.rtl]}>{q.accuracy} {score.played ? pct.format(score.correct / score.played) : '—'}</Text>
      {final && <Text style={[styles.compactText, rtl && styles.rtl]}>
        {metric(q.misses, score.wrong)} · {metric(q.timeouts, score.timeouts)}
      </Text>}
      <Text style={[styles.compactText, rtl && styles.rtl]}>
        {final ? metric(q.bestStreak, score.bestStreak) : metric(q.streak, score.streak)}
      </Text>
      {final && (
        <>
          <Text style={[styles.compactText, rtl && styles.rtl]}>{metric(q.roundWins, wins)}</Text>
          <Text style={[styles.compactText, rtl && styles.rtl]}>{q.gold} · {score.gold ? q[score.gold] : '—'}</Text>
        </>
      )}
      {!!score.topics.length && <Text style={[styles.compactText, rtl && styles.rtl]}>
        {q.strong} · {score.topics.map(topic => label(topic.labels)).join(' · ')}
      </Text>}
    </View>
  );
}

export function Scoreboard({ duel }: { duel: Duel }) {
  const { q, number, roundName } = useQuizDisplay();
  const final = duel.stage === 'finished';
  const opponentName = duel.members.find(member => member.seat !== duel.seat)?.name ?? q.opponent;
  const otherRounds = new Map(duel.otherScore.rounds.map(round => [round.round, round.points]));
  const rounds = duel.ownScore.rounds.map(round => ({ ...round, other: otherRounds.get(round.round) }));
  const ownWins = rounds.filter(round => round.other !== undefined && round.points > round.other).length;
  const otherWins = rounds.filter(round => round.other !== undefined && round.points < round.other).length;
  return (
    <>
      {!final && <QuizNote muted>{q.shared}</QuizNote>}
      <View style={styles.row}>
        <ScorePanel name={q.you} score={duel.ownScore} final={final} wins={ownWins} />
        <ScorePanel name={opponentName} score={duel.otherScore} final={final} wins={otherWins} />
      </View>
      {rounds.map(round => (
        <View key={round.round} style={styles.roundRow}>
          <QuizNote>{roundName(round.round)}</QuizNote>
          <Text style={styles.roundScores}>{number.format(round.points)} / {round.other === undefined ? '—' : number.format(round.other)}</Text>
        </View>
      ))}
    </>
  );
}

export function QuizLanguage({ language }: { language: Duel['language'] }) {
  const q = useQuizCopy();
  return <QuizNote muted>{`${q.questionLanguage} · ${languages[language]}`}</QuizNote>;
}

function questionLocale(language: Duel['language']) {
  const rtl = language === 'ar' || language === 'fa';
  const direction = rtl ? 'rtl' : 'ltr';
  return { rtl, direction, props: Platform.OS === 'web' ? { lang: language, dir: direction } : {} } as const;
}

function SourceLink({ label, url }: { label: string; url: string | null }) {
  if (!url || !/^https?:\/\/[^\s]+$/i.test(url)) return <Text style={styles.text}>{label}</Text>;
  return <ExternalLink href={url as `http://${string}` | `https://${string}`} style={styles.link}>{label}</ExternalLink>;
}

function Explanation({ card, language }: { card: ReviewCard; language: Duel['language'] }) {
  const { q, number } = useQuizDisplay();
  const locale = questionLocale(language);
  return (
    <View style={styles.explanation}>
      <Text style={styles.label}>{q.explanation}</Text>
      <Text {...locale.props} accessibilityLanguage={language} style={[styles.text, locale.rtl && styles.rtl]}>
        {card.explanation}
      </Text>
      {card.basePosition && <QuizNote muted>{`${q.base} ${number.format(card.basePosition)}`}</QuizNote>}
      {card.historicalSource && (
        <>
          <QuizNote muted>{q.historicalSource}</QuizNote>
          <SourceLink label={card.historicalSource.label} url={card.historicalSource.url} />
        </>
      )}
      {!!card.sources.length && (
        <>
          <QuizNote muted>{q.sources}</QuizNote>
          {card.sources.map((source, i) => <SourceLink key={i} label={`${source.work} · ${source.edition} · ${source.location}`} url={source.url} />)}
        </>
      )}
    </View>
  );
}

function Progress({ position }: { position: number }) {
  return (
    <View style={styles.progress} aria-hidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 15 }, (_, index) => (
        <View key={index} style={[styles.segment, index < position - 1 && styles.passed, index === position - 1 && styles.active,
          index === 14 && styles.goldSegment]} />
      ))}
    </View>
  );
}

function useRemaining(deadline: number | null) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (deadline === null) return;
    const timer = setInterval(() => setNow(performance.now()), 150);
    return () => clearInterval(timer);
  }, [deadline]);
  return deadline === null ? 0 : Math.max(0, Math.min(25, Math.ceil((deadline - now) / 1000)));
}

export function QuestionCard({ duel, deadline, disabled, answer, next }: {
  duel: Extract<Duel, { phase: 'question' | 'reveal' }>;
  deadline: number | null;
  disabled: boolean;
  answer: (option: string) => void;
  next: () => void;
}) {
  const { t } = useGameTranslation();
  const { q, number, label } = useQuizDisplay();
  const { width, fontScale } = useWindowDimensions();
  const { card } = duel;
  const reveal = duel.phase === 'reveal' ? duel.card : null;
  const gold = card.position === 15;
  const seconds = useRemaining(deadline);
  const urgent = seconds <= 5;
  const grid = width >= 365 && fontScale <= 1.24
    && (width >= 460 || card.options.every(option => option.text.length <= 31));
  const rows = grid ? [card.options.slice(0, 2), card.options.slice(2)] : card.options.map(option => [option]);
  const locale = questionLocale(duel.language);
  return (
    <>
      <Progress position={card.position} />
      <QuizNote muted>{`${q.question} ${number.format(card.position)} / ${number.format(15)} · ${gold ? q.gold : label(card.category)}${gold ? '' : ` · ${t(levelLabels[card.difficulty - 1])}`}`}</QuizNote>
      {!reveal && (
        <View style={styles.timer} accessibilityRole="timer" accessibilityLabel={`${q.remaining} ${number.format(seconds)} ${q.seconds}`}>
          <Icon name="clock" size={20} color={urgent ? quizColors.wrong : quizColors.turquoise} />
          <Text style={[styles.timerText, urgent && styles.timerUrgent]}>{number.format(seconds)} {q.seconds}</Text>
          {urgent && <Text aria-live="polite" accessibilityLiveRegion="polite" style={[styles.timerText, styles.timerUrgent]}>{q.hurry}</Text>}
        </View>
      )}
      <Text {...locale.props} accessibilityLanguage={duel.language} accessibilityRole="header" aria-level={2}
        style={[styles.heading, locale.rtl && styles.rtl]}>{card.prompt}</Text>
      {rows.map((row, i) => (
        <View key={i} style={[styles.answerRow, { direction: locale.direction }]}>
          {row.map((option, j) => {
            const letter = 'ABCD'[grid ? i * 2 + j : i];
            const right = reveal?.correct === option.id;
            const wrong = reveal?.answer === option.id && !right;
            const mark = right ? '✓' : wrong ? '×' : letter;
            const status = right ? `${q.solution}${reveal?.answer === option.id ? ` · ${q.yourAnswer}` : ''}` : wrong ? `${q.yourAnswer} · ${q.wrong}` : '';
            return reveal ? (
              <View key={option.id} style={[styles.answer, styles.answerRow, styles.resolved, right && styles.answerRight, wrong && styles.answerWrong]}>
                <Text accessibilityLabel={status || letter} style={[styles.answerKey, styles.resolvedText]}>{mark}</Text>
                <Text {...locale.props} accessibilityLanguage={duel.language} style={[styles.answerText, styles.resolvedText]}>{option.text}</Text>
              </View>
            ) : (
              <Button key={option.id} variant="option" disabled={disabled || seconds === 0} label={`${letter}. ${option.text}`}
                onPress={() => answer(option.id)} style={styles.answer}>
                <Text style={styles.answerKey}>{letter}</Text>
                <Text {...locale.props} accessibilityLanguage={duel.language} style={styles.answerText}>{option.text}</Text>
              </Button>
            );
          })}
        </View>
      ))}
      {reveal && (
        <>
          <QuizNote live>{`${q[reveal.outcome]} · ${q.points} ${number.format(reveal.points)}`}</QuizNote>
          <Explanation card={reveal} language={duel.language} />
          <Button label={card.position === 15 ? q.end : card.position % 3 === 0 ? q.overview : q.next}
            icon="chevron" disabled={disabled} onPress={next} />
        </>
      )}
    </>
  );
}

export function Recap({ cards, language, back }: { cards: RecapCard[]; language: Duel['language']; back: () => void }) {
  const { q, number, roundName } = useQuizDisplay();
  const [filter, setFilter] = useState(0);
  const locale = questionLocale(language);
  const visible = filter ? cards.filter(card => Math.ceil(card.position / 3) === filter) : cards;
  return (
    <>
      <QuizHeading>{q.recap}</QuizHeading>
      <Button variant="link" label={q.backResult} onPress={back} />
      <View style={styles.row}>
        {[0, 1, 2, 3, 4, 5].map(round => (
          <Button key={round} variant="secondary" style={styles.compact} selected={filter === round}
            label={round ? roundName(round) : q.allRounds} onPress={() => setFilter(round)} />
        ))}
      </View>
      {visible.map(card => {
        const answerText = (id: RecapCard['answer'], outcome: RecapCard['outcome']) => {
          const option = card.options.find(item => item.id === id);
          return option ? `${option.text} · ${q[outcome]}` : q[outcome];
        };
        return (
          <View key={card.position} style={styles.recap}>
            <QuizNote muted>{`${q.question} ${number.format(card.position)}${card.position === 15 ? ` · ${q.gold}` : ''}`}</QuizNote>
            <Text {...locale.props} accessibilityLanguage={language} style={styles.label}>{card.prompt}</Text>
            <QuizNote>{`${q.yourAnswer} · ${answerText(card.answer, card.outcome)}`}</QuizNote>
            <QuizNote>{`${q.theirAnswer} · ${answerText(card.otherAnswer, card.otherOutcome)}`}</QuizNote>
            <QuizNote>{`${q.solution} · ${card.options.find(option => option.id === card.correct)?.text ?? ''}`}</QuizNote>
            <Explanation card={card} language={language} />
          </View>
        );
      })}
    </>
  );
}
