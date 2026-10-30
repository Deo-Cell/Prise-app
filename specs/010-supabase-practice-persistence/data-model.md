# Data Model — 010

## Domaine (inchangé sauf mention)
- **ProfileStats** `{ streakDays ≥ 0, analysedMinutes ≥ 0 (fractionnaire), ticsChangePct: number | null, doneDates: YYYY-MM-DD[], seeded: true }`
- **PastPrise** `{ id?: uuid, date: YYYY-MM-DD, topic, score 0–100, seed, durationSec?: ≥ 0, tics?: ≥ 0 }` — `id`, `durationSec`, `tics` ajoutés (optionnels : la Mémoire démo n'en a pas).
- **AtelierProgress** `{ done: Record<StationId, 0..n>, unlocked: StationId[], selected: StationId }`
- **PracticeSettings** `{ durationSec: 60|120|180, level: 1..5 }` · **Preferences** `{ faceIdLock, hapticCoach }`

## Graines
| | DEMO_SEED (mode démo) | FRESH_SEED (compte neuf) |
|---|---|---|
| stats | 14 j, 258 min, −62 %, 6 jours | 0 j, 0 min, null, [] |
| history | 3 prises du prototype | [] |
| atelier | DEFAULT_PROGRESS | FRESH_PROGRESS (Souffle seule, 0 défi) |

## Transitions
- `recordDay(s, d)` : `d ∈ doneDates` ⇒ s ; sinon `doneDates + d`, `streakDays = (d−1 ∈ doneDates) ? streakDays + 1 : 1`.
- `addSpoken(s, sec)` : `analysedMinutes += max(0, sec) / 60`.
- Domaine en attente : `stats | settings | atelier | history` ; ajouté avant l'écriture locale, retiré après un envoi réussi.

## Stockage local (SecureStore)
- Mode démo / hors compte : préfixe `prise` (clés existantes `prise.practice`, `prise.prefs`, `prise.stats`, `prise.atelier`, `prise.history`, `prise.topic`, `prise.prepSeen`).
- Copie d'un compte : préfixe `prise.u.<uid>` (mêmes suffixes) + `prise.u.<uid>.dirty` (domaines) + `prise.u.<uid>.syncedAt` (ISO).
- Dernier uid connu : `prise.uid`.

## Tables distantes — voir [contracts/schema.sql](./contracts/schema.sql)
| Table | Clé | Colonnes |
|---|---|---|
| user_stats | user_id | streak_days int, analysed_minutes real, tics_change_pct int null, done_dates date[] |
| user_settings | user_id | duration_sec int (60/120/180), level int (1–5), haptic_coach bool, face_id_lock bool |
| atelier_progress | user_id | done jsonb, unlocked text[], selected text |
| prises | id uuid | user_id, date date, topic text, score int, duration_sec int null, tics int null, seed int, created_at |

Toutes : `updated_at timestamptz default now()`, `user_id references auth.users on delete cascade`, RLS `auth.uid() = user_id`.
