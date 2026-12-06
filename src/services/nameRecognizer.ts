import type { SharedValue } from 'react-native-reanimated';
import { SILENCE } from '../ui/ondeMath';

export type NameResult = { kind: 'name'; firstName: string } | { kind: 'no-speech' } | { kind: 'denied' } | { kind: 'cancelled' };

export interface NameRecognizer {
  /** Le moteur capte lui-même le micro et fournit le niveau de l'Onde : le Seuil ne démarre pas l'enregistreur (011 R3). */
  readonly capturesAudio?: boolean;
  listen(opts: { level: SharedValue<number>; signal: AbortSignal }): Promise<NameResult>;
}

const TICK = 50;
const MIN_SPEECH = 400;
const END_SILENCE = 700;
const MAX_SPEECH = 2600;
const NO_SPEECH = 6000;

// Reconnaissance simulée (Q1: B) : suit le vrai niveau micro, renvoie un prénom de démonstration.
export class MockNameRecognizer implements NameRecognizer {
  constructor(private demoName = 'Alex') {}

  listen({ level, signal }: { level: SharedValue<number>; signal: AbortSignal }): Promise<NameResult> {
    return new Promise((resolve) => {
      let elapsed = 0;
      let speech = 0;
      let silence = 0;
      let speechStart: number | null = null;

      const finish = (r: NameResult) => {
        clearInterval(timer);
        signal.removeEventListener('abort', onAbort);
        resolve(r);
      };
      const onAbort = () => finish({ kind: 'cancelled' });

      const timer = setInterval(() => {
        elapsed += TICK;
        if (level.value > SILENCE) {
          speech += TICK;
          silence = 0;
          speechStart ??= elapsed - TICK;
        } else if (speech > 0) {
          silence += TICK;
        }
        if (speech >= MIN_SPEECH && (silence >= END_SILENCE || elapsed - (speechStart ?? 0) >= MAX_SPEECH)) {
          finish({ kind: 'name', firstName: this.demoName });
        } else if (speech < MIN_SPEECH && elapsed >= NO_SPEECH) {
          finish({ kind: 'no-speech' });
        }
      }, TICK);

      if (signal.aborted) onAbort();
      else signal.addEventListener('abort', onAbort);
    });
  }
}
