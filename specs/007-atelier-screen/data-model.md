# Data model — 007

```ts
type StationId = 'souffle' | 'silence' | 'structure' | 'rythme' | 'intonation' | 'impro';
type Defi = { title: string; durationSec: number };          // titre ≤ 5 mots
type Station = { id: StationId; name: string; hue: number; defis: readonly Defi[] };
type AtelierProgress = { done: Record<StationId, number>; unlocked: StationId[]; selected: StationId };
type DefiStatus = 'done' | 'current' | 'upcoming';
type PastPrise = { date: string /* YYYY-MM-DD */; topic: string; score: number /* 0–100 */; seed: number };
type DefiRef = { station: StationId; index: number };      // PriseParams.defi?
```

Graine : done = { souffle 3, silence 2, structure 1, rythme 0, intonation 0, impro 0 } ; unlocked = souffle…rythme ; selected = silence.
Règles : `done ∈ [0, defis.length]` ; `defiStatus = i < done ? done : i === done ? current : upcoming` ; `completeDefi` incrémente seulement si `index === done` et station débloquée ; station complète ⇒ première station verrouillée suivante ajoutée à `unlocked`.
