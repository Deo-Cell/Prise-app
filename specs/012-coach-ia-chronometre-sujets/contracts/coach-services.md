# Contrats — 012

## GroqClient (`src/services/groq.ts`)
```ts
createGroqClient({ apiKey, baseUrl = GROQ_BASE_URL, fetch = globalThis.fetch }): GroqClient
interface GroqClient {
  transcribe(uri: string, opts?: { signal?: AbortSignal }): Promise<GroqTranscript>;          // erreur HTTP ⇒ throw
  chatJson(messages: ChatMessage[], opts?: { signal?: AbortSignal }): Promise<unknown>;        // contenu JSON parsé
}
withTimeout<T>(ms, run: (signal) => Promise<T>): Promise<T>   // abort + rejet au délai
whisperTokens(t: GroqTranscript, elapsedSec): TimedToken[]    // hallucinations ⇒ []
```

## Configuration (`src/services/groqConfig.ts`)
```ts
groqEnv = { apiKey: process.env.EXPO_PUBLIC_GROQ_API_KEY, baseUrl: process.env.EXPO_PUBLIC_GROQ_BASE_URL }
isGroqConfigured(env): boolean       // vide / placeholder ⇒ false
loadGroq(env = groqEnv): GroqClient | null
```

## Analyseur (`src/services/groqAnalyzer.ts`)
```ts
createGroqAnalyzer({ groq, fallback, transcribeTimeoutMs = 8_000, coachTimeoutMs = 10_000 }): SpeechAnalyzer
// pas d'uri / échec transcription ⇒ fallback ; transcription vide ⇒ résultat muet ; coach invalide ⇒ résultat local
selectSpeechServices(engine: SpeechEngine | null, groq: GroqClient | null = null)
```

## Coach (logique pure, `src/features/prise/coach.ts`)
```ts
coachMessages({ topic, level, durationSec, spokenSec, words }): ChatMessage[]
parseCoach(raw: unknown, spokenCount: number): Coach | null
partsFromCoach(words: Word[], pillars: CoachPillar[]): PrepPart[]
applyCoach(result: PriseResult, coach: Coach, { elapsedSec, durationSec }): PriseResult
prepSpans(corrected: string): { tag: PrepName | null; text: string }[]
fitsDeclic(text: string): boolean    // ≤ 7 mots lexicaux
```

## Barème (`src/features/prise/scoring.ts`)
`strictScore(input: ScoreInput): number` (0–100, entier).

## Compte à rebours (`src/features/prise/clock.ts`)
`FINAL_SEC = 10` · `inFinal(elapsed, duration)` · `crossesFinal(prev, next, duration)`.

## UI
- `Onde` : `mode: 'idle' | 'live' | 'busy'`.
- `RetourScreen` : `onCoach?: (coach: Coach) => void` ; bouton `RETOUR_COPY.coach = 'Coach'` si `result.coach`.
- `CoachSheet({ coach })` : route `Coach: { coach: Coach }` (formSheet, détentes 0,6 / 1).
