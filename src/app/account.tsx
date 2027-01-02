import { Link, Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Text } from 'react-native';

import { Button } from '@/game/ui';
import { getPlayerClient } from '@/player/client';
import { usePlayerCopy } from '@/player/copy';
import { usePlayerSession } from '@/player/session';
import { PlayerField, PlayerNotice, PlayerPage, ui } from '@/player/ui';

export default function AccountRoute() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return <AccountForm key={mode} register={mode === 'register'} />;
}

function AccountForm({ register }: { register: boolean }) {
  const copy = usePlayerCopy();
  const { account, ready, chooseGuest } = usePlayerSession();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const busy = useRef(false);

  async function submit() {
    if (busy.current) return;
    const instance = getPlayerClient();
    if (!instance) { setNotice(copy.setup); return; }
    const displayName = name.trim().replace(/\s+/gu, ' ');
    if (register && ([...displayName].length < 2 || [...displayName].length > 24 ||
        /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(displayName))) {
      setNotice(copy.nameHint);
      return;
    }
    if (register && [...password].length < 8) { setNotice(copy.passwordHint); return; }
    busy.current = true;
    setPending(true);
    setNotice(null);
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } = register
        ? await instance.auth.signUp({ ...credentials, options: { data: { display_name: displayName } } })
        : await instance.auth.signInWithPassword(credentials);
      if (error) throw error;
      if (register && !data.session) setConfirmed(true);
    } catch {
      setNotice(register ? copy.registerError : copy.authError);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (account) return <Redirect href="/" />;
  const heading = register ? copy.register : copy.login;
  return (
    <PlayerPage title={heading}>
      {confirmed ? <PlayerNotice>{copy.confirmEmail}</PlayerNotice> : (
        <>
          {register && <PlayerField label={copy.displayName} value={name} onChangeText={setName} maxLength={48}
            autoComplete="nickname" autoCapitalize="words" editable={!pending} />}
          <PlayerField label={copy.email} value={email} onChangeText={setEmail} autoComplete="email"
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} editable={!pending} />
          <PlayerField label={copy.password} value={password} onChangeText={setPassword} secureTextEntry
            autoComplete={register ? 'new-password' : 'current-password'} autoCapitalize="none"
            editable={!pending} onSubmitEditing={() => { if (ready && email.trim() && password) void submit(); }} />
          {notice && <PlayerNotice>{notice}</PlayerNotice>}
          <Button label={pending ? copy.loading : heading} disabled={!ready || pending || !email.trim() || !password}
            onPress={() => { void submit(); }} />
        </>
      )}
      <Link replace href={{ pathname: '/account', params: { mode: register ? 'login' : 'register' } }} style={ui.linkText}>
        {register ? copy.login : copy.register}
      </Link>
      <Button variant="link" label={copy.guest} disabled={pending} onPress={() => { chooseGuest(); router.replace('/'); }} />
      {!ready && <Text style={ui.note}>{copy.loading}</Text>}
    </PlayerPage>
  );
}
