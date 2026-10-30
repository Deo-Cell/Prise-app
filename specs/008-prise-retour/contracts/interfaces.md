# Interfaces — 008

- `src/features/prise/clock.ts` : `formatClock(sec)`, `PREP_NEED`, `liveDots(elapsed, duration)`.
- `src/features/prise/analysis.ts` : types, `scoreOf(tics, absent)`, `declicOf(parts, tics)`, `demoAnalysis({ elapsedSec, durationSec })`.
- `src/features/prise/partition.ts` : `wordIndexAt(pos, n)`, `karaoke(words, k)`, `band(parts, n)`, `ticWindow(i, n)`, `segmentWindow(part, n)`, `playLabel({ playing, pos }, spokenSec)`.
- `src/services/analyzer.ts` : `SpeechAnalyzer`, `demoAnalyzer` ; `ServicesProvider` += `analyzer`.
- `MicLevel` += `pause()`, `resume()`, `stop(): Promise<string | null>`.
- `PracticeRepository` += `addHistory`, `markDone`, `getPrepSeen`, `setPrepSeen`.
- Routes : `Retour: RetourParams`, `Prep: { fromRetour: PriseParams }`, `Transcript: { words: Word[] }`.
- Écrans : `PriseScreen`, `RetourScreen`, `PrepSheet`, `TranscriptSheet` ; UI : `PrepCapsules`, `Partition`, `usePlayback`.
