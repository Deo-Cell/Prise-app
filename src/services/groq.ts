// Client Groq (012, inspiré de ../app/src/services/groq.ts) : Whisper horodaté par mot et complétion JSON.
// `fetch` injectable pour les tests ; aucune clé ici (voir groqConfig.ts, lue depuis .env).
import { segmentsToTokens } from '../features/prise/transcript';
import type { TimedToken } from '../features/prise/tics';
import type { ChatMessage } from '../features/prise/coach';

export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const WHISPER_MODEL = 'whisper-large-v3-turbo';
// llama-3.3-70b-versatile retiré par Groq (404 model_not_found, déc. 2026) ; raisonnement bref pour rester rapide.
export const COACH_MODEL = 'openai/gpt-oss-120b';
/** Prompt rédigé comme le texte attendu : Whisper garde alors les hésitations (R2). */
export const WHISPER_PROMPT = 'Euh, heu, alors… en fait, du coup, genre, voilà. Transcription exacte avec toutes les hésitations.';

export type GroqWord = { word: string; start: number; end: number };
export type GroqTranscript = { text: string; words: GroqWord[] };

export interface GroqClient {
  transcribe(uri: string, opts?: { signal?: AbortSignal }): Promise<GroqTranscript>;
  chatJson(messages: ChatMessage[], opts?: { signal?: AbortSignal }): Promise<unknown>;
}

type Fetch = typeof fetch;

async function failure(res: Response, what: string): Promise<Error> {
  const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  return new Error(body?.error?.message ?? `Groq ${what} (${res.status})`);
}

const audioType = (uri: string) => {
  const ext = uri.split('?')[0].split('.').pop()?.toLowerCase() ?? 'm4a';
  return { name: `prise.${ext}`, type: ext === 'wav' ? 'audio/wav' : ext === 'webm' ? 'audio/webm' : 'audio/m4a' };
};

export function createGroqClient({ apiKey, baseUrl = GROQ_BASE_URL, fetch: doFetch = globalThis.fetch }: { apiKey: string; baseUrl?: string; fetch?: Fetch }): GroqClient {
  const base = baseUrl.replace(/\/+$/, '');
  const auth = { Authorization: `Bearer ${apiKey}` };
  return {
    async transcribe(uri, { signal } = {}) {
      const form = new FormData();
      // React Native : fichier local envoyé par son uri.
      form.append('file', { uri, ...audioType(uri) } as unknown as Blob);
      form.append('model', WHISPER_MODEL);
      form.append('language', 'fr');
      form.append('response_format', 'verbose_json');
      form.append('timestamp_granularities[]', 'word');
      form.append('temperature', '0');
      form.append('prompt', WHISPER_PROMPT);
      const res = await doFetch(`${base}/audio/transcriptions`, { method: 'POST', headers: auth, body: form, signal });
      if (!res.ok) throw await failure(res, 'transcription');
      const data = (await res.json()) as { text?: unknown; words?: unknown };
      const words = Array.isArray(data.words)
        ? data.words.filter(
            (w): w is GroqWord => typeof w?.word === 'string' && typeof w?.start === 'number' && typeof w?.end === 'number',
          )
        : [];
      return { text: typeof data.text === 'string' ? data.text : '', words };
    },

    async chatJson(messages, { signal } = {}) {
      const res = await doFetch(`${base}/chat/completions`, {
        method: 'POST',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: COACH_MODEL, messages, temperature: 0.3, reasoning_effort: 'low', response_format: { type: 'json_object' } }),
        signal,
      });
      if (!res.ok) throw await failure(res, 'coach');
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const raw = data.choices?.[0]?.message?.content ?? '';
      return JSON.parse(raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim());
    },
  };
}

/** Exécute `run` avec un signal annulé au délai ; rejette au délai même si `run` ignore le signal. */
export function withTimeout<T>(ms: number, run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const ctrl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      ctrl.abort();
      reject(new Error('timeout'));
    }, ms);
  });
  return Promise.race([run(ctrl.signal), timeout]).finally(() => clearTimeout(timer));
}

/** Phrases inventées par Whisper sur un silence (R2). */
const HALLUCINATION = /amara\.org|sous-titr|merci d['’]avoir regardé|abonnez-vous/i;
const HALLUCINATION_MAX_WORDS = 15;

/** Mots Whisper ⇒ jetons horodatés ; sans horodatage : mots répartis ; hallucination sur silence ⇒ aucun mot. */
export function whisperTokens({ text, words }: GroqTranscript, elapsedSec: number): TimedToken[] {
  const count = text.split(/\s+/).filter(Boolean).length;
  if (HALLUCINATION.test(text) && count <= HALLUCINATION_MAX_WORDS) return [];
  if (words.length === 0) return segmentsToTokens({ transcript: text, segments: [] }, elapsedSec);
  return words
    .map((w) => ({ text: w.word.trim(), start: Math.max(0, w.start), end: Math.max(w.start, w.end) }))
    .filter((w) => w.text.length > 0);
}
