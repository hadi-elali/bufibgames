import { useAudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import type { Surah } from './surahs';

type Passage = 'surah' | number;

export function useRecitation(surah: Surah, enabled: boolean) {
  const { boundaries } = surah;
  // A local blob keeps seeking available on web hosts that serve MP3 files without byte ranges.
  const player = useAudioPlayer(surah.audio, { updateInterval: 80, downloadFirst: Platform.OS === 'web' });
  const request = useRef<{ passage: Passage; seeking: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [verse, setVerse] = useState<number>();
  const [error, setError] = useState(false);

  const stop = useCallback(() => {
    if (!request.current) return;
    request.current = null;
    player.pause();
    setPlaying(false);
    setVerse(undefined);
  }, [player]);

  useFocusEffect(useCallback(() => stop, [stop]));

  useEffect(() => {
    if (!enabled) stop();
  }, [enabled, stop]);

  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', status => {
      if (status.error) {
        stop();
        setError(true);
        return;
      }
      if (status.isLoaded) setReady(true);

      const active = request.current;
      if (!active || active.seeking) return;

      const position = status.currentTime;
      const end = active.passage === 'surah' ? boundaries[boundaries.length - 1] : boundaries[active.passage + 1] - 0.17;
      if (status.didJustFinish || position >= end) {
        stop();
      } else if (active.passage === 'surah') {
        const index = boundaries.findIndex((start, index) => position >= start && position < boundaries[index + 1]);
        setVerse(index >= 0 ? index : undefined);
      }
    });
    return () => subscription.remove();
  }, [boundaries, player, stop]);

  function play(passage: Passage) {
    if (!enabled || !player.isLoaded) return;
    player.pause();
    const active = { passage, seeking: true };
    request.current = active;
    setError(false);
    setPlaying(true);
    setVerse(passage === 'surah' ? undefined : passage);
    const seek = player.seekTo(passage === 'surah' ? 0 : boundaries[passage], 0, 0);

    // On web, seeking sets the media position synchronously. Playing here retains the tap gesture.
    if (Platform.OS === 'web') player.play();
    void seek.then(() => {
      if (request.current !== active) return;
      active.seeking = false;
      if (Platform.OS !== 'web') player.play();
    }).catch(() => {
      if (request.current !== active) return;
      stop();
      setError(true);
    });
  }

  return { play, stop, ready, playing, verse, error };
}
