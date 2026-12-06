import { useMemo, useRef } from 'react';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { LevelSample } from '../features/prise/transcript';
import { dbToLevel } from '../ui/ondeMath';

export interface MicLevel {
  requestPermission(): Promise<'granted' | 'denied'>;
  start(): Promise<void>;
  pause(): void;
  resume(): void;
  /** Arrête l'enregistrement ; renvoie le fichier enregistré (réécoute au Retour), ou null. */
  stop(): Promise<string | null>;
  level: SharedValue<number>; // 0–1, ~30 Hz
  /** Niveau relevé depuis le dernier `start()`, en temps d'enregistrement (pauses exclues) — énergie des mots (011 R6). */
  envelope(): LevelSample[];
}

const POLL_MS = 33;

// Niveau micro réel via expo-audio (metering) ; l'enregistrement de la Prise est réécouté au Retour (008).
export function useMicLevel(): MicLevel {
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const level = useSharedValue(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const samples = useRef<LevelSample[]>([]);

  return useMemo<MicLevel>(
    () => ({
      level,
      envelope: () => samples.current,
      async requestPermission() {
        try {
          const res = await requestRecordingPermissionsAsync();
          return res.granted ? 'granted' : 'denied';
        } catch {
          return 'denied';
        }
      },
      async start() {
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        if (timer.current) clearInterval(timer.current);
        samples.current = [];
        timer.current = setInterval(() => {
          const { metering, isRecording, durationMillis } = recorder.getStatus();
          const v = metering == null ? 0 : dbToLevel(metering);
          level.value = v;
          if (isRecording) samples.current.push({ t: durationMillis / 1000, v });
        }, POLL_MS);
      },
      pause() {
        level.value = 0;
        try {
          recorder.pause();
        } catch {
          // pas d'enregistrement en cours
        }
      },
      resume() {
        try {
          recorder.record();
        } catch {
          // pas d'enregistrement préparé
        }
      },
      async stop() {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        level.value = 0;
        try {
          await recorder.stop();
          await setAudioModeAsync({ allowsRecording: false });
          return recorder.uri ?? null;
        } catch {
          return null; // déjà arrêté ou jamais démarré
        }
      },
    }),
    [recorder, level],
  );
}
