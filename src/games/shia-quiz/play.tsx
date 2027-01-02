import { Image } from 'expo-image';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ExternalLink } from '@/components/external-link';
import { Icon } from '@/game/icons';
import { languages, levelLabels, useGameTranslation } from '@/game/i18n';
import { Button } from '@/game/ui';
import { shiaQuizLogo } from '@/games/catalog';

import { avatarArt, topicArt } from './art';
import { useQuizCopy } from './copy';
import { quizColors as colors, quizStyles as styles } from './style';
import type { Avatar, Duel, Labels, Outcome, RecapCard, ReviewCard, Score } from './types';

type QuizButtonProps = Omit<ComponentProps<typeof Button>, 'variant'> & {
  tone?: 'primary' | 'secondary' | 'gold' | 'plain' | 'tool' | 'danger';
};

export function QuizButton({ tone = 'primary', icon, iconOnly, label, style, textStyle, children, ...props }: QuizButtonProps) {
  const primary = tone === 'primary' || tone === 'gold';
  const color = primary ? '#062933' : tone === 'danger' ? colors.wrong : colors.ink;
  const variant = primary ? 'primary' : tone === 'secondary' ? 'secondary' : tone === 'tool' ? 'tool' : 'link';
  const appearance = tone === 'primary' ? styles.buttonPrimary : tone === 'gold' ? styles.buttonGold
    : tone === 'secondary' ? styles.buttonSecondary : tone === 'tool' ? styles.buttonTool : styles.buttonPlain;
  return (
    <Button {...props} variant={variant} label={label} style={[styles.button, appearance, style]}>
      {children ?? (
        <>
          {icon && <Icon name={icon} size={20} color={tone === 'tool' ? colors.turquoise : color} />}
          {!iconOnly && <Text style={[styles.buttonLabel, { color }, textStyle]}>{label}</Text>}
        </>
      )}
    </Button>
  );
}

export function QuizHeading({ children, center = false, gold = false }: { children: string; center?: boolean; gold?: boolean }) {
  const { rtl } = useGameTranslation();
  return <Text accessibilityRole="header" aria-level={2}
    style={[styles.heading, rtl && styles.rtl, center && styles.center, gold && styles.gold]}>{children}</Text>;
}

export function QuizNote({ children, muted = false, live = false, center = false, accent = false }: {
  children: ReactNode; muted?: boolean; live?: boolean; center?: boolean; accent?: boolean;
}) {
  const { rtl } = useGameTranslation();
  return <Text aria-live={live ? 'polite' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined}
    style={[muted ? styles.muted : styles.text, rtl && styles.rtl, center && styles.center, accent && styles.accent]}>{children}</Text>;
}

export function useQuizDisplay() {
  const { language } = useGameTranslation();
  const q = useQuizCopy();
  const number = new Intl.NumberFormat(language);
  const label = (labels: Labels) => labels[language] ?? labels.de;
  return { q, number, label, roundName: (round: number) => round === 5 ? q.finale : `${q.round} ${number.format(round)}` };
}

export function Pet({ avatar, size, highlighted = false }: { avatar?: Avatar; size: number; highlighted?: boolean }) {
  return avatar ? <Image aria-hidden source={avatarArt[avatar]} style={[styles.pet, { width: size, height: size },
    highlighted && { borderWidth: 2, borderColor: colors.gold }]} /> : (
    <View aria-hidden style={[styles.pet, styles.unknown, { width: size, height: size }]}>
      <Text style={styles.unknownText}>?</Text>
    </View>
  );
}

export function TopicArt({ id, large = false }: { id?: string | null; large?: boolean }) {
  const source = id ? topicArt[id] : undefined;
  if (!source && !large) return null;
  return <Image aria-hidden source={source ?? shiaQuizLogo} style={large ? styles.introArt : styles.topicArt} />;
}

export function MatchLine({ duel, compact = false, intro = false }: { duel: Duel; compact?: boolean; intro?: boolean }) {
  const { q, number } = useQuizDisplay();
  const mine = duel.members.find(member => member.seat === duel.seat);
  const other = duel.members.find(member => member.seat !== duel.seat);
  const size = compact ? 35 : 67;
  return (
    <View style={[styles.versus, compact ? styles.matchFooter : styles.scoreSummary]}>
      <View style={styles.player}>
        <Pet avatar={mine?.avatar} size={size} highlighted={intro && mine?.seat === duel.starter} />
        {mine && <Text numberOfLines={1} style={styles.playerName}>{mine.name}</Text>}
      </View>
      <View>
        <Text style={[styles.score, compact && styles.scoreSmall, (!other || intro) && styles.gold]}>
          {other && !intro ? `${number.format(duel.ownScore.points)} : ${number.format(duel.otherScore.points)}` : 'VS'}
        </Text>
        {!!other && !intro && <QuizNote muted center>{q.points}</QuizNote>}
      </View>
      <View style={styles.player}>
        <Pet avatar={other?.avatar} size={size} highlighted={intro && other?.seat === duel.starter} />
        {other && <Text numberOfLines={1} style={styles.playerName}>{other.name}</Text>}
      </View>
    </View>
  );
}

const outcomeColors: Record<Outcome, string> = { correct: colors.correct, wrong: colors.wrong, timeout: colors.orange };
const outcomeIcons = { correct: 'check', wrong: 'close', timeout: 'clock' } as const;

function Mark({ outcome, gold }: { outcome?: Outcome | null; gold: boolean }) {
  const q = useQuizCopy();
  return (
    <View accessible accessibilityLabel={outcome ? q[outcome] : q.roundOpen} style={[
      styles.mark, outcome && [styles.markFilled, { backgroundColor: outcomeColors[outcome] }], gold && styles.markGold,
    ]}>
      {outcome && <Icon name={outcomeIcons[outcome]} size={13} color={colors.navy} />}
    </View>
  );
}

export function Scoreboard({ duel, onReview }: { duel: Duel; onReview?: (round: number) => void }) {
  const { q, number, label, roundName } = useQuizDisplay();
  const { language } = useGameTranslation();
  const { width, fontScale } = useWindowDimensions();
  const [selected, setSelected] = useState<number | null>(null);
  const final = duel.stage === 'finished';
  const own = duel.ownScore;
  const other = duel.otherScore;
  const opponentName = duel.members.find(member => member.seat !== duel.seat)?.name ?? q.opponent;
  const percent = new Intl.NumberFormat(language, { style: 'percent' });
  const accuracy = (score: Score) => score.played ? percent.format(score.correct / score.played) : '—';
  const best = (score: Score) => score.topics.length ? label(score.topics[0].labels) : '—';
  const roundCount = final ? 5 : Math.ceil(duel.position / 3);
  const ownRounds = new Map(own.rounds.map(round => [round.round, round.points]));
  const otherRounds = new Map(other.rounds.map(round => [round.round, round.points]));
  let wins = 0;
  let losses = 0;
  ownRounds.forEach((value, round) => {
    const opponent = otherRounds.get(round);
    if (opponent === undefined) return;
    if (value > opponent) wins += 1;
    if (value < opponent) losses += 1;
  });
  const metrics = [
    [q.hits, number.format(own.correct), number.format(other.correct)],
    [q.misses, number.format(own.wrong), number.format(other.wrong)],
    [q.timeouts, number.format(own.timeouts), number.format(other.timeouts)],
    [q.accuracy, accuracy(own), accuracy(other)],
    [q.bestStreak, number.format(own.bestStreak), number.format(other.bestStreak)],
    [q.roundWins, number.format(wins), number.format(losses)],
    [q.strong, best(own), best(other)],
    [q.gold, own.gold ? q[own.gold] : '—', other.gold ? q[other.gold] : '—'],
  ];
  return (
    <>
      <MatchLine duel={duel} />
      {!final && (
        <View style={styles.stats}>
          {([[q.accuracy, accuracy(own), 'check'], [q.streak, number.format(own.streak), 'flag'],
            [q.strong, best(own), 'book']] as const).map(([title, value, icon]) => (
            <View key={title} style={styles.stat}>
              <Icon name={icon} size={18} color={colors.turquoise} />
              <Text style={[styles.muted, styles.center]}>{title}</Text>
              <Text style={styles.statValue}>{value}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={[styles.scoreBody, final && width >= 820 && fontScale <= 1.25 && styles.scoreBodyWide]}>
        <View style={styles.scoreColumn}>
          <Text accessibilityRole="header" aria-level={3} style={styles.label}>{q.roundHistory}</Text>
          {!final && <QuizNote muted>{q.shared}</QuizNote>}
          {Array.from({ length: roundCount }, (_, index) => {
            const round = index + 1;
            const topic = duel.roundTopics?.[index];
            const mine = ownRounds.get(round);
            const theirs = otherRounds.get(round);
            const positions = [1, 2, 3].map(offset => index * 3 + offset);
            const result = mine === undefined || theirs === undefined ? q.roundOpen
              : mine === theirs ? q.roundDraw : mine > theirs ? q.roundWon : q.roundLost;
            const active = selected === round;
            const title = topic ? label(topic.labels) : roundName(round);
            return (
              <View key={round} style={styles.spacer}>
                <Pressable accessibilityRole="button" aria-expanded={final ? undefined : active}
                  accessibilityLabel={`${roundName(round)} · ${title} · ${result}`}
                  onPress={() => onReview ? onReview(round) : setSelected(active ? null : round)}
                  style={({ pressed }) => [styles.roundRow, (active || pressed) && styles.roundActive]}>
                  <View style={styles.marks}>
                    {duel.outcomes ? positions.map(position => <Mark key={position} outcome={duel.outcomes?.[position]?.own} gold={position === 15} />)
                      : <Text style={styles.label}>{mine === undefined ? '—' : number.format(mine)}</Text>}
                  </View>
                  <View style={styles.roundTitle}>
                    <Text style={[styles.label, styles.center, round === 5 && styles.gold]}>{title}</Text>
                    <Text style={[styles.muted, styles.center]}>{result}</Text>
                  </View>
                  <View style={styles.marks}>
                    {duel.outcomes ? positions.map(position => <Mark key={position} outcome={duel.outcomes?.[position]?.other} gold={position === 15} />)
                      : <Text style={styles.label}>{theirs === undefined ? '—' : number.format(theirs)}</Text>}
                  </View>
                </Pressable>
                {active && <QuizNote center muted>{`${roundName(round)} · ${mine ?? '—'} : ${theirs ?? '—'} ${q.points}`}</QuizNote>}
              </View>
            );
          })}
        </View>
        {final && (
          <View style={styles.scoreColumn}>
            <Text accessibilityRole="header" aria-level={3} style={styles.label}>{q.compare}</Text>
            <View style={styles.metricRow}>
              <Text style={[styles.metricValue, styles.accent]}>{q.you}</Text>
              <Text style={styles.metricLabel} />
              <Text numberOfLines={1} style={styles.metricValue}>{opponentName}</Text>
            </View>
            {metrics.map(([title, mine, theirs]) => (
              <View key={title} style={styles.metricRow}>
                <Text accessibilityLabel={`${q.you} · ${title} · ${mine}`} style={styles.metricValue}>{mine}</Text>
                <Text style={[styles.muted, styles.metricLabel]}>{title}</Text>
                <Text accessibilityLabel={`${opponentName} · ${title} · ${theirs}`} style={styles.metricValue}>{theirs}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </>
  );
}

export function QuizLanguage({ language }: { language: Duel['language'] }) {
  const q = useQuizCopy();
  return <QuizNote muted center>{`${q.questionLanguage} · ${languages[language]}`}</QuizNote>;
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
      <Text style={[styles.label, styles.accent]}>{q.explanation}</Text>
      <Text {...locale.props} accessibilityLanguage={language} style={[styles.text, locale.rtl && styles.rtl]}>{card.explanation}</Text>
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

function useRemaining(deadline: number | null) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (deadline === null) return;
    const timer = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(timer);
  }, [deadline]);
  return deadline === null ? 0 : Math.max(0, Math.min(1, (deadline - now) / 25000));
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
  const remaining = useRemaining(deadline);
  const seconds = Math.ceil(remaining * 25);
  const hue = seconds <= 5 ? colors.wrong : seconds <= 15 ? colors.gold : colors.turquoise;
  const grid = width >= 340 && fontScale <= 1.24;
  const narrow = grid && width < 540;
  const rows = grid ? [card.options.slice(0, 2), card.options.slice(2)] : card.options.map(option => [option]);
  const locale = questionLocale(duel.language);
  const art = card.categoryId ? topicArt[card.categoryId] : undefined;
  return (
    <>
      <View style={styles.questionHead}>
        <Image aria-hidden source={shiaQuizLogo} style={styles.logo} />
        <View style={styles.questionMeta}>
          <Text style={[styles.label, gold && styles.gold]}>{gold ? `${q.gold} ×2` : label(card.category)}</Text>
          <QuizNote muted>{`${q.question} ${number.format(card.position)} / ${number.format(15)}${gold ? '' : ` · ${t(levelLabels[card.difficulty - 1])}`}`}</QuizNote>
        </View>
        {reveal ? <Text style={[styles.label, styles.gold]}>{reveal.points > 0 ? '+' : ''}{number.format(reveal.points)} {q.points}</Text> : (
          <View style={styles.timer} accessibilityRole="timer" accessibilityLabel={`${q.remaining} ${number.format(seconds)} ${q.seconds}`}>
            <Svg aria-hidden width={55} height={55} viewBox="0 0 56 56" style={{ position: 'absolute' }}>
              <Circle cx={28} cy={28} r={24} fill="#0B2441" stroke="#385371" strokeWidth={4} />
              {remaining > 0 && <Circle cx={28} cy={28} r={24} stroke={hue} strokeWidth={4} strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 24} strokeDashoffset={(1 - remaining) * 2 * Math.PI * 24}
                transform="rotate(-90 28 28)" fill="none" />}
            </Svg>
            <Text style={[styles.timerText, { color: hue }]}>{number.format(seconds)}</Text>
          </View>
        )}
      </View>
      <View style={styles.questionPrompt}>
        {art && <Image source={art} aria-hidden style={styles.questionArt} />}
        <Text {...locale.props} accessibilityLanguage={duel.language} accessibilityRole="header" aria-level={2}
          style={[styles.heading, styles.questionText, { textAlign: locale.rtl ? 'right' : 'left' }]}>{card.prompt}</Text>
      </View>
      {!reveal && <View aria-hidden style={styles.timerTrack}>
        <View style={[styles.timerFill, { width: `${remaining * 100}%`, backgroundColor: hue }]} />
      </View>}
      {rows.map((row, i) => (
        <View key={row[0].id} style={[styles.answerRow, { direction: locale.direction }]}>
          {row.map((option, j) => {
            const letter = 'ABCD'[grid ? i * 2 + j : i];
            const right = reveal?.correct === option.id;
            const picked = reveal?.answer === option.id;
            const wrong = picked && !right;
            const mark = right ? '✓' : wrong ? '×' : letter;
            const status = right ? q.solution : wrong ? q.wrong : '';
            const optionLabel = [`${letter}. ${option.text}`, status, picked ? q.yourAnswer : ''].filter(Boolean).join(' · ');
            const content = <>
              <Text aria-hidden style={styles.answerKey}>{mark}</Text>
              <Text {...locale.props} accessibilityLanguage={duel.language} style={[styles.answerText, narrow && styles.center]}>{option.text}</Text>
            </>;
            const layout = [styles.answer, narrow && styles.answerNarrow];
            return reveal ? (
              <View key={option.id} accessible accessibilityLabel={optionLabel}
                style={[layout, right ? styles.answerRight : wrong ? styles.answerWrong : styles.answerDim]}>{content}</View>
            ) : (
              <Button key={option.id} variant="option" disabled={disabled || remaining === 0} label={optionLabel}
                onPress={() => answer(option.id)} style={layout}>{content}</Button>
            );
          })}
        </View>
      ))}
      {reveal && (
        <>
          <View style={styles.metaItem} accessibilityLiveRegion="polite" aria-live="polite">
            <Icon name={outcomeIcons[reveal.outcome]} size={19} color={outcomeColors[reveal.outcome]} />
            <Text style={[styles.label, { color: outcomeColors[reveal.outcome] }]}>{q[reveal.outcome]}</Text>
          </View>
          <Explanation card={reveal} language={duel.language} />
          <QuizButton label={card.position === 15 ? q.end : card.position === 14 ? q.toGold : card.position % 3 === 0 ? q.duelBoard : q.next}
            tone={gold ? 'gold' : 'primary'} disabled={disabled} onPress={next} />
        </>
      )}
    </>
  );
}

export function Recap({ cards, language, initialRound, back }: {
  cards: RecapCard[]; language: Duel['language']; initialRound: number; back: () => void;
}) {
  const { q, number, roundName } = useQuizDisplay();
  const [filter, setFilter] = useState(initialRound);
  const [expanded, setExpanded] = useState<number | null>(null);
  const locale = questionLocale(language);
  const visible = filter ? cards.filter(card => Math.ceil(card.position / 3) === filter) : cards;
  return (
    <>
      <QuizHeading center>{q.recap}</QuizHeading>
      <QuizButton tone="plain" label={q.backResult} onPress={back} />
      <View style={styles.meta}>
        {[0, 1, 2, 3, 4, 5].map(round => (
          <QuizButton key={round} tone={round === filter ? 'gold' : 'tool'} selected={filter === round}
            label={round ? roundName(round) : q.allRounds} style={{ width: 'auto', paddingHorizontal: 10, minHeight: 44 }}
            onPress={() => { setFilter(round); setExpanded(null); }} />
        ))}
      </View>
      {visible.map(card => {
        const open = expanded === card.position;
        return (
          <View key={card.position} style={styles.recap}>
            <Pressable accessibilityRole="button" aria-expanded={open} style={styles.recapHead}
              onPress={() => setExpanded(open ? null : card.position)}>
              <Mark outcome={card.outcome} gold={card.position === 15} />
              <View style={styles.questionMeta}>
                <QuizNote muted>{`${q.question} ${number.format(card.position)}${card.position === 15 ? ` · ${q.gold}` : ''}`}</QuizNote>
                <Text {...locale.props} accessibilityLanguage={language} style={styles.label}>{card.prompt}</Text>
              </View>
              <Icon name={open ? 'minus' : 'plus'} size={18} color={colors.muted} />
            </Pressable>
            {open && (
              <>
                {card.options.map((option, index) => {
                  const picked = card.answer === option.id;
                  const other = card.otherAnswer === option.id;
                  const right = card.correct === option.id;
                  return <View key={option.id} style={[styles.explanation, right ? styles.answerRight : picked || other ? styles.answerWrong : null]}>
                    <Text {...locale.props} accessibilityLanguage={language} style={styles.text}>{'ABCD'[index]}. {option.text}</Text>
                    {(picked || other || right) && <QuizNote muted>{[
                      right ? q.solution : null, picked ? q.yourAnswer : null, other ? q.theirAnswer : null,
                    ].filter(Boolean).join(' · ')}</QuizNote>}
                  </View>;
                })}
                {card.outcome === 'timeout' && <QuizNote>{q.yourAnswer} · {q.timeout}</QuizNote>}
                {card.otherOutcome === 'timeout' && <QuizNote>{q.theirAnswer} · {q.timeout}</QuizNote>}
                <Explanation card={card} language={language} />
              </>
            )}
          </View>
        );
      })}
    </>
  );
}
