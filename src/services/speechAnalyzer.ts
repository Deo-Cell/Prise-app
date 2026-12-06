import { buildResult, mergeFinals, segmentsToTokens, type TranscriptChunk } from '../features/prise/transcript';
import { TIC_PHRASES } from '../features/prise/tics';
import { demoAnalyzer, type SpeechAnalyzer } from './analyzer';
import { devLog } from './devLog';
import { ON_DEVICE_ERRORS, onDevice, SPEECH_LANG, type SpeechEngine } from './speechEngine';

export const ANALYSIS_TIMEOUT_MS = 10_000; // 012 FR-005 : repli sans bloquer l'utilisateur

export type Transcription = { kind: 'ok'; chunk: TranscriptChunk } | { kind: 'empty' } | { kind: 'failed' };

/** Transcription d'un enregistrement (011 R4) : résultats finaux recollés ; aucune parole ⇒ empty ; panne ou délai sans mot ⇒ failed. */
export function transcribeFile(engine: SpeechEngine, uri: string, { timeoutMs = ANALYSIS_TIMEOUT_MS } = {}): Promise<Transcription> {
  return new Promise((resolve) => {
    const finals: TranscriptChunk[] = [];
    let onDeviceTry = onDevice(engine);
    let retry = false;
    let failed = false;
    let settled = false;

    const settle = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      subs.forEach((s) => s.remove());
      const chunk = mergeFinals(finals);
      if (chunk.transcript.trim()) resolve({ kind: 'ok', chunk });
      else resolve(failed ? { kind: 'failed' } : { kind: 'empty' });
    };
    const start = () => {
      try {
        engine.start({
          lang: SPEECH_LANG,
          audioSource: { uri },
          continuous: true,
          interimResults: false,
          addsPunctuation: false,
          contextualStrings: [...TIC_PHRASES],
          requiresOnDeviceRecognition: onDeviceTry,
        });
      } catch {
        failed = true;
        settle();
      }
    };

    const subs = [
      engine.addListener('result', (e) => {
        const r = e.results[0];
        if (!e.isFinal || !r) return;
        finals.push({
          transcript: r.transcript,
          segments: r.segments.map((s) => ({ text: s.segment, startMs: s.startTimeMillis, endMs: s.endTimeMillis })),
        });
      }),
      engine.addListener('error', (e) => {
        if (e.error === 'no-speech' || e.error === 'speech-timeout' || e.error === 'aborted') return;
        if (!finals.length && onDeviceTry && ON_DEVICE_ERRORS.includes(e.error)) retry = true;
        else failed = true;
      }),
      engine.addListener('end', () => {
        if (!retry) return settle();
        retry = false;
        onDeviceTry = false;
        start();
      }),
    ];
    const timer = setTimeout(() => {
      failed = true;
      engine.abort();
      settle();
    }, timeoutMs);

    start();
  });
}

// Analyse réelle de la Prise (011 US2) ; sans enregistrement, sans permission ou en panne : démonstration (US3).
export function createSpeechAnalyzer(
  engine: SpeechEngine,
  { fallback = demoAnalyzer, timeoutMs = ANALYSIS_TIMEOUT_MS }: { fallback?: SpeechAnalyzer; timeoutMs?: number } = {},
): SpeechAnalyzer {
  return {
    async analyze(input) {
      const { uri, elapsedSec, durationSec, envelope = [] } = input;
      if (!uri) return fallback.analyze(input);
      const granted = await engine.requestPermissionsAsync().then((p) => p.granted, () => false);
      if (!granted) {
        devLog('reconnaissance vocale refusée ⇒ démonstration');
        return fallback.analyze(input);
      }
      const t = await transcribeFile(engine, uri, { timeoutMs });
      devLog(`transcription du système : ${t.kind}`);
      if (t.kind === 'failed') return fallback.analyze(input);
      const tokens = t.kind === 'ok' ? segmentsToTokens(t.chunk, elapsedSec) : [];
      return buildResult({ tokens, envelope, elapsedSec, durationSec });
    },
  };
}
