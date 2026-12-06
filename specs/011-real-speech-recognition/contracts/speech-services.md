# Contrats — 011

## SpeechEngine (`src/services/speechEngine.ts`)
```ts
type SpeechEngine = Pick<typeof ExpoSpeechRecognitionModule,
  'start' | 'stop' | 'abort' | 'requestPermissionsAsync' | 'addListener' | 'supportsOnDeviceRecognition' | 'isRecognitionAvailable'>;
loadSpeechEngine(): SpeechEngine | null   // module absent, exception ou indisponible ⇒ null
```

## NameRecognizer (`src/services/nameRecognizer.ts`)
```ts
interface NameRecognizer {
  /** Le moteur capte lui-même le micro (le Seuil ne démarre pas l'enregistreur). */
  readonly capturesAudio?: boolean;
  listen(opts: { level: SharedValue<number>; signal: AbortSignal }): Promise<NameResult>;
}
class SpeechNameRecognizer implements NameRecognizer   // src/services/speechNameRecognizer.ts
class MockNameRecognizer implements NameRecognizer     // inchangé (repli)
```

## SpeechAnalyzer (`src/services/analyzer.ts`, `src/services/speechAnalyzer.ts`)
```ts
interface SpeechAnalyzer { analyze(input: AnalysisInput): Promise<PriseResult> }
createSpeechAnalyzer(engine: SpeechEngine, { fallback = demoAnalyzer, timeoutMs = 45_000 }): SpeechAnalyzer
transcribeFile(engine, uri, { timeoutMs }): Promise<TranscriptChunk[] | 'empty' | 'failed'>
```

## Logique pure
- `extractFirstName(transcript): string | null` — `src/features/seuil/firstName.ts`
- `markTics(tokens: TimedToken[]): TimedToken & { tic }[]`, `TIC_PHRASES` — `src/features/prise/tics.ts`
- `mergeFinals(chunks)`, `segmentsToTokens(chunks, elapsedSec)`, `buildResult({ tokens, envelope, elapsedSec, durationSec }): PriseResult` — `src/features/prise/transcript.ts`

## Sélection (`src/services/speechSelection.ts`)
```ts
selectSpeechServices(engine: SpeechEngine | null): { nameRecognizer: NameRecognizer; analyzer: SpeechAnalyzer }
// null ⇒ MockNameRecognizer + demoAnalyzer
```

## MicLevel (ajout)
`envelope(): LevelSample[]` — relevé depuis le dernier `start()`.
