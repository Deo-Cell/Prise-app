import type { SpeechEngine } from '../src/services/speechEngine';

type Handler = (e: never) => void;

// Moteur vocal factice : enregistre les démarrages, émet les évènements du module à la demande.
export function fakeSpeechEngine({ granted = true, onDevice = true } = {}) {
  const handlers = new Map<string, Set<Handler>>();
  const emit = (name: string, payload: unknown = null) => [...(handlers.get(name) ?? [])].forEach((h) => (h as (e: unknown) => void)(payload));
  const engine = {
    isRecognitionAvailable: () => true,
    supportsOnDeviceRecognition: () => onDevice,
    requestPermissionsAsync: jest.fn(async () => ({ granted })),
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    addListener: jest.fn((name: string, h: Handler) => {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name)!.add(h);
      return { remove: () => handlers.get(name)!.delete(h) };
    }),
  };
  const listeners = () => [...handlers.values()].reduce((n, s) => n + s.size, 0);
  return {
    engine: engine as unknown as SpeechEngine & typeof engine,
    emit,
    listeners,
    result: (transcript: string, isFinal = false, segments: { segment: string; startTimeMillis: number; endTimeMillis: number }[] = []) =>
      emit('result', { isFinal, results: [{ transcript, confidence: 0.9, segments: segments.map((s) => ({ ...s, confidence: 0.9 })) }] }),
    error: (error: string) => emit('error', { error, message: error }),
    end: () => emit('end'),
  };
}
