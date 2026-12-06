# Data Model — 011

- **Word** (inchangé, 008) `{ text, start, end (s, temps de l'enregistrement), energy (8–42 ; silence 2), tic, silence }`
- **LevelSample** `{ t: s ≥ 0 (temps d'enregistrement), v: 0–1 }` — relevé ~30 Hz, pauses exclues.
- **TimedSegment** `{ text, startMs, endMs }` — sortie du moteur (segments iOS / Android 14+).
- **TranscriptChunk** `{ transcript, segments: TimedSegment[] }` — un résultat final.
- **TicPhrase** : `string[]` normalisés — `euh, heu, hum, bah, ben, bref, voilà/voila, genre*, du coup, en fait, tu vois, tu sais, en gros, on va dire, je veux dire` (*sauf `genre de` / `genre d'`).
- **NameResult** `{ kind: 'name', firstName } | { kind: 'no-speech' } | { kind: 'denied' } | { kind: 'cancelled' }` (`denied` ajouté).
- **AnalysisInput** `{ elapsedSec, durationSec, uri, envelope?: LevelSample[] }`.
- **PriseOutcome** `{ elapsedSec, uri, envelope: LevelSample[] }`.

## Constantes
| Nom | Valeur | Rôle |
|---|---|---|
| NAME_END_SILENCE_MS | 900 | fin d'écoute après la dernière parole |
| NAME_MAX_SPEECH_MS | 5 000 | durée max après la première parole |
| NAME_NO_SPEECH_MS | 6 000 | abandon sans parole |
| SILENCE_GAP_SEC | 1 | silence marqué |
| ANALYSIS_TIMEOUT_MS | 45 000 | délai max de transcription |
| PREP_BANDS | .18 / .24 / .38 / .20 | bandes temporelles |
| SCORE_EMPTY | 44 | aucune parole |
