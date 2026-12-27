import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Platform } from 'react-native';

import { defaultLanguage, GameTranslation, translationFor } from './i18n';
import { loadSession, saveSession, type Session } from './storage';

type GameSession = {
  session: Session | null;
  setSession: Dispatch<SetStateAction<Session | null>>;
};

const SessionContext = createContext<GameSession>({ session: null, setSession: () => {} });

export function GameSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const language = session?.language ?? defaultLanguage;
  const translation = useMemo(() => translationFor(language), [language]);

  useEffect(() => {
    let active = true;
    void loadSession().then(saved => {
      if (active) setSession(saved);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (session) void saveSession(session);
  }, [session]);

  useEffect(() => {
    if (Platform.OS === 'web') document.documentElement.lang = language;
  }, [language]);

  return (
    <SessionContext.Provider value={{ session, setSession }}>
      <GameTranslation.Provider value={translation}>{children}</GameTranslation.Provider>
    </SessionContext.Provider>
  );
}

export const useGameSession = () => useContext(SessionContext);
