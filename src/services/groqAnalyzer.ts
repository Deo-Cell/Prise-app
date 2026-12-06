import { applyCoach, coachMessages, parseCoach } from '../features/prise/coach';
import { buildResult } from '../features/prise/transcript';
import type { SpeechAnalyzer } from './analyzer';
import { whisperTokens, withTimeout, type GroqClient } from './groq';

export const GROQ_TRANSCRIBE_TIMEOUT_MS = 8_000;
export const GROQ_COACH_TIMEOUT_MS = 10_000;

// Analyse rapide (012 US2–US3) : Whisper Groq ⇒ Partition ; coach LLM ⇒ PREP réel, barème, feuille Coach.
// Transcription impossible ⇒ `fallback` (moteur du système 10 s, puis démonstration) ; coach impossible ⇒ résultat local.
export function createGroqAnalyzer({
  groq,
  fallback,
  transcribeTimeoutMs = GROQ_TRANSCRIBE_TIMEOUT_MS,
  coachTimeoutMs = GROQ_COACH_TIMEOUT_MS,
}: {
  groq: GroqClient;
  fallback: SpeechAnalyzer;
  transcribeTimeoutMs?: number;
  coachTimeoutMs?: number;
}): SpeechAnalyzer {
  return {
    async analyze(input) {
      const { uri, elapsedSec, durationSec, envelope = [], topic, level } = input;
      if (!uri) return fallback.analyze(input);
      let transcript;
      try {
        transcript = await withTimeout(transcribeTimeoutMs, (signal) => groq.transcribe(uri, { signal }));
      } catch {
        return fallback.analyze(input);
      }
      const tokens = whisperTokens(transcript, elapsedSec);
      const local = buildResult({ tokens, envelope, elapsedSec, durationSec });
      if (!tokens.length || !topic) return local;
      try {
        const messages = coachMessages({ topic, level, durationSec, spokenSec: local.spokenSec, words: local.words });
        const raw = await withTimeout(coachTimeoutMs, (signal) => groq.chatJson(messages, { signal }));
        const coach = parseCoach(raw, local.words.filter((w) => !w.silence).length);
        return coach ? applyCoach(local, coach, { elapsedSec, durationSec }) : local;
      } catch {
        return local;
      }
    },
  };
}
