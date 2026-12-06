import { requireOptionalNativeModule } from 'expo';
import type { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

// Moteur de reconnaissance du système (011 R2) : sous-ensemble du module, remplaçable par un faux moteur en test.
export type SpeechEngine = Pick<
  typeof ExpoSpeechRecognitionModule,
  'start' | 'stop' | 'abort' | 'requestPermissionsAsync' | 'addListener' | 'supportsOnDeviceRecognition' | 'isRecognitionAvailable'
>;

export const SPEECH_LANG = 'fr-FR';

/** Module natif absent (Expo Go, Jest) ou reconnaissance indisponible ⇒ null : services de démonstration. */
export function loadSpeechEngine(): SpeechEngine | null {
  // Expo Go n'embarque pas le module : on teste sa présence avant l'import, qui lèverait une erreur rouge.
  if (!requireOptionalNativeModule('ExpoSpeechRecognition')) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ExpoSpeechRecognitionModule: engine } = require('expo-speech-recognition') as typeof import('expo-speech-recognition');
    return engine.isRecognitionAvailable() ? engine : null;
  } catch {
    return null;
  }
}

/** Erreurs levées avant toute écoute quand la reconnaissance sur l'appareil n'est pas possible (R5). */
export const ON_DEVICE_ERRORS: readonly string[] = ['language-not-supported', 'service-not-allowed', 'network', 'client', 'unknown'];

/** Sur l'appareil si possible (011 FR-016). */
export function onDevice(engine: SpeechEngine) {
  try {
    return engine.supportsOnDeviceRecognition();
  } catch {
    return false;
  }
}
