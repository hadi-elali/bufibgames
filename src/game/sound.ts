import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

const tapSource = require('@/assets/game/tap.wav');
const accentSource = require('@/assets/game/accent.wav');

export function useGameSound() {
  const sounds = useRef<Partial<Record<'tap' | 'accent', AudioPlayer>>>({});

  useEffect(() => () => {
    const { tap, accent } = sounds.current;
    sounds.current = {};
    tap?.remove();
    accent?.remove();
  }, []);

  return useCallback((strong = false) => {
    const key = strong ? 'accent' : 'tap';
    try {
      const player = sounds.current[key] ??= createAudioPlayer(strong ? accentSource : tapSource);
      void player.seekTo(0).then(() => player.play()).catch(() => undefined);
    } catch {
      // Play is still available when audio is unavailable.
    }
  }, []);
}
