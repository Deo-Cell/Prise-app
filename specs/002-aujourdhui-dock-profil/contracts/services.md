# Contract — Services

## `PracticeRepository` — `src/services/practice.ts` (nouveau)

```ts
type Duration = 60 | 120 | 180;
type Level = 1 | 2 | 3 | 4 | 5;
type PracticeSettings = { durationSec: Duration; level: Level };
type Preferences = { faceIdLock: boolean; hapticCoach: boolean };
type TopicState = { index: number; date: string };
type ProfileStats = { streakDays: number; analysedMinutes: number; ticsChangePct: number | null; doneDates: string[]; seeded: true };

interface PracticeRepository {
  getSettings(): Promise<PracticeSettings>;            // défauts { 120, 3 }
  setSettings(s: PracticeSettings): Promise<void>;
  getPrefs(): Promise<Preferences>;                    // défauts { false, true }
  setPrefs(p: Preferences): Promise<void>;
  getTopic(): Promise<TopicState | null>;
  setTopic(t: TopicState): Promise<void>;
  getStats(today: string): Promise<ProfileStats>;      // initialise la démo au premier appel
}
```

- `localPractice` : implémentation `expo-secure-store` (clés `prise.practice`, `prise.prefs`, `prise.topic`, `prise.stats`), JSON protégé, valeurs invalides ⇒ défauts.
- Future `supabasePractice` : même interface, à partir de `Profile` / `Speech` de `src/services/supabase.ts`.

## `Store` — `src/services/store.ts` (étendu)

```ts
clearSession(): Promise<void>;   // supprime prise.session ; profil conservé
```

## `ServicesProvider` (étendu)

`Services` gagne `practice: PracticeRepository` (défaut `localPractice`, surchargeable via `overrides`).
