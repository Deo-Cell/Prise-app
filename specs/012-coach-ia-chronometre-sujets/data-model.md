# Data Model — 012

- **CoachPillar** `{ key: 'P' | 'R' | 'E' | 'P2', present: boolean, strength: 0–1, first: number | null }` — `first` : indice du premier mot parlé du pilier.
- **Coach** `{ pillars: CoachPillar[4], relevance: 0–1, depth: 0–1, declic: string, critique: string, axes: string[1–4], corrected: string, suggestions: string[0–4] }`.
- **PriseResult** (008) + `coach?: Coach`.
- **AnalysisInput** (011) + `topic?: string`, `level?: number (1–5)`.
- **GroqTranscript** `{ text: string, words: { word, start, end }[] }` (secondes).
- **ScoreInput** `{ words: Word[], parts: PrepPart[], elapsedSec, durationSec, spokenSec, relevance?: 0–1, depth?: 0–1 }`.

## Barème (`strictScore`)
| Composante | Max | Calcul |
|---|---|---|
| Contenu | 40 | coach : 40·(0,6·pertinence + 0,4·profondeur) ; sans : 20·min(1, mots distincts / 80) |
| Structure | 25 | Σ piliers présents 6,25·force |
| Fluidité | 20 | 20 − min(10 ; 2,5·tics/min) − débit − min(6 ; 2·silences ≥ 3 s) ; débit : hors 110–170 mots/min ⇒ min(6 ; écart / 10) |
| Complétude | 15 | 15·(écoulé / prévu) |

Plafonds (le plus bas l'emporte) :
| Condition | Plafond |
|---|---|
| aucune parole | 0 |
| écoulé < 25 % | 35 |
| < 50 % | 55 |
| < 75 % | 75 |
| < 30 mots | 40 |
| pertinence < 0,4 | 45 |
| pertinence < 0,6 | 60 |
| sans coach | 84 |
| 85+ exige : pertinence ≥ 0,8, profondeur ≥ 0,75, 4 piliers présents de force ≥ 0,6, ≤ 2 tics/min, écoulé ≥ 90 % | sinon 84 |

## Constantes
| Nom | Valeur |
|---|---|
| FINAL_SEC | 10 |
| GROQ_TRANSCRIBE_TIMEOUT_MS | 8 000 |
| GROQ_COACH_TIMEOUT_MS | 10 000 |
| ANALYSIS_TIMEOUT_MS (natif) | 10 000 (011 : 45 000) |
| DECLIC_MAX_WORDS | 7 |
| SCORE_EMPTY | 0 (011 : 44) |
| TOPICS | 28 |
