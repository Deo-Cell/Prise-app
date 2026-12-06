import type { SharedValue } from 'react-native-reanimated';
import { extractFirstName } from '../features/seuil/firstName';
import type { NameRecognizer, NameResult } from './nameRecognizer';
import { ON_DEVICE_ERRORS, onDevice, SPEECH_LANG, type SpeechEngine } from './speechEngine';

export const NAME_END_SILENCE_MS = 900;
export const NAME_MAX_SPEECH_MS = 5_000;
export const NAME_NO_SPEECH_MS = 6_000;
const STOP_GRACE_MS = 1_500; // fin attendue après stop(), sinon conclusion sur le dernier texte

/** Volume du moteur (−2 à 10, < 0 inaudible) ⇒ niveau de l'Onde 0–1. */
export const volumeToLevel = (v: number) => Math.max(0, Math.min(1, v / 10));

// Prénom réel au Seuil (011 R3) : écoute directe en français, le moteur fournit aussi le niveau de l'Onde.
export class SpeechNameRecognizer implements NameRecognizer {
  readonly capturesAudio = true;

  constructor(private engine: SpeechEngine) {}

  async listen({ level, signal }: { level: SharedValue<number>; signal: AbortSignal }): Promise<NameResult> {
    if (signal.aborted) return { kind: 'cancelled' };
    const granted = await this.engine.requestPermissionsAsync().then((p) => p.granted, () => false);
    if (!granted) return { kind: 'denied' };
    if (signal.aborted) return { kind: 'cancelled' };
    return this.session(level, signal);
  }

  private session(level: SharedValue<number>, signal: AbortSignal): Promise<NameResult> {
    const engine = this.engine;
    return new Promise((resolve) => {
      let transcript = '';
      let heard = false;
      let ended = false;
      let settled = false;
      let retry = false;
      let onDeviceTry = onDevice(engine);
      let endTimer: ReturnType<typeof setTimeout> | undefined;
      let maxTimer: ReturnType<typeof setTimeout> | undefined;
      let graceTimer: ReturnType<typeof setTimeout> | undefined;

      const done = (r: NameResult) => {
        if (settled) return;
        settled = true;
        [endTimer, maxTimer, graceTimer, noSpeechTimer].forEach(clearTimeout);
        subs.forEach((s) => s.remove());
        signal.removeEventListener('abort', onAbort);
        if (!ended) engine.abort();
        level.value = 0;
        resolve(r);
      };
      const conclude = () => {
        const firstName = extractFirstName(transcript);
        done(firstName ? { kind: 'name', firstName } : { kind: 'no-speech' });
      };
      const stopNow = () => {
        engine.stop();
        graceTimer ??= setTimeout(conclude, STOP_GRACE_MS);
      };
      const onSpeech = () => {
        if (!heard) maxTimer = setTimeout(stopNow, NAME_MAX_SPEECH_MS);
        heard = true;
        clearTimeout(endTimer);
        endTimer = setTimeout(stopNow, NAME_END_SILENCE_MS);
      };
      const onAbort = () => done({ kind: 'cancelled' });
      const start = () => {
        ended = false;
        try {
          engine.start({
            lang: SPEECH_LANG,
            interimResults: true,
            continuous: false,
            requiresOnDeviceRecognition: onDeviceTry,
            volumeChangeEventOptions: { enabled: true, intervalMillis: 50 },
          });
        } catch {
          ended = true;
          done({ kind: 'no-speech' });
        }
      };

      const subs = [
        engine.addListener('result', (e) => {
          const text = e.results[0]?.transcript ?? '';
          if (text.trim()) {
            transcript = text;
            onSpeech();
          }
          if (e.isFinal && heard) conclude();
        }),
        engine.addListener('volumechange', (e) => {
          level.value = volumeToLevel(e.value);
        }),
        engine.addListener('error', (e) => {
          if (e.error === 'aborted') return;
          if (e.error === 'not-allowed') return done({ kind: 'denied' });
          // Reconnaissance sur l'appareil impossible : une seconde tentative standard à la fin de cette session (R5).
          if (!heard && onDeviceTry && ON_DEVICE_ERRORS.includes(e.error)) retry = true;
        }),
        engine.addListener('end', () => {
          ended = true;
          if (retry) {
            retry = false;
            onDeviceTry = false;
            return start();
          }
          conclude();
        }),
      ];
      const noSpeechTimer = setTimeout(() => !heard && done({ kind: 'no-speech' }), NAME_NO_SPEECH_MS);

      signal.addEventListener('abort', onAbort);
      start();
    });
  }
}
