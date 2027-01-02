import { Image } from 'expo-image';
import { Link, router, useFocusEffect } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { palette } from '@/constants/palette';
import { Icon } from '@/game/icons';
import { isLanguage, languages, useGameTranslation, type Language } from '@/game/i18n';
import { useGameSession } from '@/game/session';
import { Button } from '@/game/ui';
import { games } from '@/games/catalog';
import { canPlayGame, useGameStatus } from '@/games/status';
import { usePlayerCopy } from '@/player/copy';
import { usePlayerSession } from '@/player/session';
import { PlayerNotice, ui } from '@/player/ui';

const gridGap = 18;

export function generateMetadata(): Metadata {
  return { title: 'Spiele' };
}

function GameCard({ game, width, available }: { game: (typeof games)[number]; width: number; available: boolean }) {
  const { t, rtl } = useGameTranslation();
  const [focused, setFocused] = useState(false);
  const title = t(game.title);
  const playable = available && !!game.route;
  const description = game.route ? t(game.description) : undefined;
  const groupSize = game.route && game.groupSize ? t(game.groupSize) : undefined;
  const action = t('playGame');
  const cardWidth = width ? { width } : styles.initialCardWidth;
  const cardHeight = width ? { minHeight: width } : styles.initialSquare;
  const content = (
    <>
      <View style={styles.artwork} importantForAccessibility="no-hide-descendants" aria-hidden>
        <View style={styles.artworkBack} />
        <View style={styles.artworkFront}>
          {'artwork' in game ? (
            <Image source={game.artwork} contentFit="contain" style={styles.logo} />
          ) : (
            <Text style={styles.placeholderSymbol}>{game.symbol}</Text>
          )}
        </View>
      </View>
      <View style={styles.details}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.gameTitle, rtl && styles.rtlText]}>{title}</Text>
        <Text style={[styles.description, rtl && styles.rtlText]}>
          {playable ? description : t('gameUnavailable')}
        </Text>
        {playable && (
          <View style={styles.cardFooter}>
            {groupSize && (
              <View style={styles.group}>
                <Icon name="users" size={16} color={palette.primary} />
                <Text style={styles.groupText}>{groupSize}</Text>
              </View>
            )}
            <View style={styles.play}>
              <Icon name="play" size={14} color={palette.white} />
              <Text style={styles.action}>{action}</Text>
            </View>
          </View>
        )}
      </View>
    </>
  );

  if (!playable || !game.route) {
    return <View style={[styles.card, cardWidth, cardHeight]}>{content}</View>;
  }

  return (
    <Link href={game.route} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`${title}. ${description}${groupSize ? ` ${groupSize}.` : ''} ${action}`}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={cardWidth}>
        {({ pressed }) => (
          <View style={[styles.card, cardHeight, focused && styles.focus, pressed && styles.pressed]}>
            {content}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function LanguageChoice({ code, disabled, onSelect }: {
  code: Language; disabled: boolean; onSelect: (code: Language) => void;
}) {
  const { language } = useGameTranslation();
  const [focused, setFocused] = useState(false);
  const selected = code === language;
  const webLanguage = Platform.OS === 'web' ? { lang: code } : {};

  return (
    <Pressable
      {...webLanguage}
      accessibilityLanguage={code}
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      aria-pressed={selected}
      accessibilityLabel={languages[code]}
      disabled={disabled}
      onPress={() => onSelect(code)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.languageChoice, selected && styles.selected, focused && styles.focus, pressed && styles.pressed]}>
      <Text style={[styles.languageText, selected && styles.selectedText]}>{languages[code]}</Text>
    </Pressable>
  );
}

export default function GamesScreen() {
  const [gridWidth, setGridWidth] = useState(0);
  const logoTaps = useRef({ count: 0, last: 0 });
  const insets = useSafeAreaInsets();
  const { direction, rtl, t, webLocale } = useGameTranslation();
  const { session, setSession } = useGameSession();
  const { account, displayName, guest, ready, chooseGuest, signOut } = usePlayerSession();
  const copy = usePlayerCopy();
  const pendingName: unknown = account?.user_metadata.display_name;
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const statuses = {
    hangman: useGameStatus('hangman'),
    crossword: useGameStatus('crossword'),
    quizduell: useGameStatus('quizduell'),
  };
  const columns = gridWidth >= 864 ? 3 : gridWidth >= 580 ? 2 : 1;
  const cardWidth = Math.floor((gridWidth - (columns - 1) * gridGap) / columns);

  useFocusEffect(useCallback(() => () => {
    logoTaps.current = { count: 0, last: 0 };
  }, []));

  function tapLogo() {
    const now = Date.now();
    const { count, last } = logoTaps.current;
    const next = now - last <= 1500 ? count + 1 : 1;
    logoTaps.current = { count: next, last: now };
    if (next === 5) {
      logoTaps.current = { count: 0, last: 0 };
      router.push('/admin');
    }
  }

  function selectLanguage(language: Language) {
    setSession(current => current && current.language !== language ? { ...current, language } : current);
  }

  async function leaveAccount() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      await signOut();
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <View {...webLocale} style={[styles.screen, { direction }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={[styles.scroll, {
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left + 18,
        paddingRight: insets.right + 18,
      }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="bufib games" onPress={tapLogo} style={styles.markButton}>
            <Image source={require('@/assets/brand/games-mark.png')} contentFit="contain" loading="eager"
              style={styles.mark} accessible={false} aria-hidden />
          </Pressable>
          <View role="group" accessibilityLabel={t('language')} style={styles.languageChoices}>
            {Object.keys(languages).filter(isLanguage).map(code => (
              <LanguageChoice key={code} code={code} disabled={!session} onSelect={selectLanguage} />
            ))}
          </View>
        </View>
        <View style={styles.content}>
          <Text accessibilityRole="header" aria-level={1} style={[styles.heading, rtl && styles.rtlText]}>{t('games')}</Text>
          <View style={ui.panel}>
            {!ready ? <PlayerNotice>{copy.loading}</PlayerNotice> : (
              <>
                {account ? (
                  <View style={ui.row}>
                    <Text style={ui.label}>{displayName ?? (typeof pendingName === 'string' ? pendingName : copy.account)}</Text>
                    <Button variant="link" label={copy.logout} disabled={signingOut} onPress={() => { void leaveAccount(); }} />
                  </View>
                ) : (
                  <>
                    {guest ? <Text style={ui.label}>{copy.guestMode}</Text> : <Button label={copy.guest} onPress={chooseGuest} />}
                    <View style={ui.row}>
                      <Link href={{ pathname: '/account', params: { mode: 'register' } }} style={ui.linkText}>{copy.register}</Link>
                      <Link href={{ pathname: '/account', params: { mode: 'login' } }} style={ui.linkText}>{copy.login}</Link>
                    </View>
                  </>
                )}
                {signOutError && <PlayerNotice>{copy.network}</PlayerNotice>}
                <Link href="/leaderboard" style={ui.linkText}>{copy.leaderboard}</Link>
              </>
            )}
          </View>
          {(guest || account) && <View style={styles.games} onLayout={event => setGridWidth(event.nativeEvent.layout.width)}>
            {games.map(game => {
              const status = game.id === 'hangman' || game.id === 'crossword' || game.id === 'quizduell'
                ? statuses[game.id] : undefined;
              if (status === 'hidden') return null;
              return <GameCard key={game.id} game={game} width={cardWidth} available={!status || canPlayGame(status)} />;
            })}
          </View>}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.canvas },
  scroll: { flexGrow: 1, alignItems: 'center' },
  header: {
    width: '100%', maxWidth: 1060, flexDirection: 'row', flexWrap: 'wrap',
    alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: palette.border,
  },
  mark: { width: 48, height: 48 },
  markButton: { width: 48, height: 48, borderRadius: 10 },
  content: { width: '100%', maxWidth: 1060, gap: 22, paddingTop: 38, paddingBottom: 52 },
  heading: { color: palette.ink, fontSize: 52, fontWeight: '800', textAlign: 'left' },
  games: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: gridGap },
  initialCardWidth: { width: '100%', maxWidth: 342 },
  initialSquare: { aspectRatio: 1 },
  card: {
    borderWidth: 2, borderColor: palette.border, borderRadius: 24, padding: 12, gap: 12,
    backgroundColor: palette.surface, boxShadow: '0px 8px 26px #153B3610',
  },
  artwork: {
    minHeight: 85, flexGrow: 1, borderRadius: 15, overflow: 'hidden',
    justifyContent: 'center', alignItems: 'center', backgroundColor: palette.mint,
  },
  artworkBack: {
    position: 'absolute', start: '14%', top: '15%', width: '72%', height: '71%', borderRadius: 13,
    backgroundColor: palette.mintStrong, transform: [{ translateX: -10 }, { rotate: '-7deg' }],
  },
  artworkFront: {
    position: 'absolute', start: '11%', top: '12%', width: '78%', height: '76%', alignItems: 'center', justifyContent: 'center',
    borderRadius: 13, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.border,
    transform: [{ translateX: 6 }, { rotate: '4deg' }],
  },
  logo: { width: '88%', height: '90%' },
  placeholderSymbol: { color: palette.primary, fontSize: 44, fontWeight: '800', writingDirection: 'ltr' },
  details: { gap: 7, paddingHorizontal: 2, paddingBottom: 2 },
  gameTitle: { color: palette.ink, fontSize: 21, fontWeight: '800', textAlign: 'left' },
  description: { color: palette.muted, fontSize: 14, lineHeight: 20, textAlign: 'left' },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 4 },
  group: {
    flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1,
    borderRadius: 16, backgroundColor: palette.gold, paddingVertical: 6, paddingHorizontal: 9,
  },
  groupText: { color: palette.ink, fontSize: 13, fontWeight: '700', flexShrink: 1 },
  play: {
    flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44,
    borderRadius: 22, backgroundColor: palette.primary, paddingHorizontal: 13,
  },
  action: { color: palette.white, fontWeight: '800', fontSize: 14, flexShrink: 1 },
  languageChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  languageChoice: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 22,
    borderWidth: 2, borderColor: 'transparent',
  },
  languageText: { color: palette.muted, fontSize: 14, fontWeight: '600' },
  selected: { backgroundColor: palette.mint },
  selectedText: { color: palette.ink },
  focus: { borderColor: palette.primary },
  pressed: { opacity: .82 },
  rtlText: { textAlign: 'right' },
});
