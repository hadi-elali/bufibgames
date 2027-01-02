import { Stack } from 'expo-router';

import { palette } from '@/constants/palette';
import { GameSessionProvider } from '@/game/session';
import { PlayerSessionProvider } from '@/player/session';

export const unstable_settings = {
  anchor: 'index',
};

export default function RootLayout() {
  return (
    <GameSessionProvider>
      <PlayerSessionProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }} />
      </PlayerSessionProvider>
    </GameSessionProvider>
  );
}
