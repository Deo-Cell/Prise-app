import { useCallback, useEffect, useReducer, useRef } from 'react';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';

const UPDATE_MS = 60; // tête de lecture et karaoké fluides

// Réécoute de la prise enregistrée : position en fraction [0 ; 1], lecture d'un intervalle (segment, tic).
export function usePlayback(uri: string | null, fallbackSec: number) {
  const player = useAudioPlayer(uri ? { uri } : null, { updateInterval: UPDATE_MS });
  const status = useAudioPlayerStatus(player);
  const [, render] = useReducer((n: number) => n + 1, 0);
  const stopAt = useRef<number | null>(null);
  const total = status.duration > 0 ? status.duration : fallbackSec;
  const pos = total > 0 ? Math.min(1, status.currentTime / total) : 0;

  // Fin d'un intervalle demandé.
  useEffect(() => {
    if (stopAt.current != null && pos >= stopAt.current) {
      stopAt.current = null;
      player.pause();
      render();
    }
  }, [pos, player]);

  const play = useCallback(
    (from: number, to = 1) => {
      if (!uri || total <= 0) return;
      stopAt.current = to < 1 ? to : null;
      player.seekTo(from * total);
      player.play();
      render();
    },
    [uri, total, player],
  );

  const pause = useCallback(() => {
    stopAt.current = null;
    player.pause();
    render();
  }, [player]);

  const toggle = useCallback(() => {
    if (status.playing) return pause();
    play(pos >= 0.999 ? 0 : pos, 1);
  }, [status.playing, pos, pause, play]);

  return { available: !!uri, playing: status.playing, pos, play, pause, toggle };
}
