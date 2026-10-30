# Data model — 008

```ts
type Word = { text: string; start: number; end: number; energy: number; tic: boolean; silence: boolean }; // secondes
type PrepLetter = 'P' | 'R' | 'E';
type PrepPart = { letter: PrepLetter; name: 'Point' | 'Raison' | 'Exemple' | 'Point final'; first: number; last: number; present: boolean; strength: number };
type PriseResult = { words: Word[]; parts: PrepPart[]; tics: number; score: number; declic: string; spokenSec: number };
type RetourParams = { prise: PriseParams; result: PriseResult; uri: string | null };
```
Règles : `present_i = frac ≥ need_i` (0,1 / 0,33 / 0,62 / 0,92) ; points en Prise allumés à `need_i − 0,04` ; `score = clamp(94 − 4·tics − 8·absents, 44, 96)` ; déclic : voir spec FR-009.
