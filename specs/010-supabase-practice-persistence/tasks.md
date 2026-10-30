# Tasks: Persistance de la pratique dans le compte (Supabase)

**Input**: plan.md, spec.md, research.md, data-model.md, contracts/
**Tests**: demandés (constitution III, gates tsc + npm test).

## Phase 1: Setup
- [X] T001 Migration SQL (user_stats, user_settings, atelier_progress, prises ; RLS `auth.uid() = user_id` ; checks durée 60/120/180, niveau 1–5, score 0–100) in supabase/migrations/20261030000000_practice.sql
- [X] T002 [P] `newId()` UUID v4 in src/services/id.ts

## Phase 2: Foundational
- [X] T003 [P] `PastPrise` + `id?`, `durationSec?`, `tics?` in src/features/atelier/memory.ts ; `FRESH_PROGRESS` (Souffle seule, 0 défi) in src/features/atelier/stations.ts
- [X] T004 `recordDay`, `addSpoken`, `DEMO_SEED`, `FRESH_SEED`, `createLocalPractice({ prefix, seed })`, `localPractice = createLocalPractice()` ; validation PastPrise étendue in src/services/practice.ts
- [X] T005 [P] `formatAnalysed` sur minutes fractionnaires (plancher) in src/features/today/profileStats.ts
- [X] T006 Tests : recordDay (série +1 / 1 / inchangée), addSpoken, préfixe de compte isolé, graine vierge, id attribué in __tests__/practice.test.ts, __tests__/profileStats.test.ts

## Phase 3: User Story 1 — Retrouver sa pratique (P1)
- [X] T007 [P] [US1] Conversion domaine ⇄ lignes + validation in src/services/practiceRows.ts
- [X] T008 [US1] `PracticeRemote` + `supabaseRemote(client)` in src/services/practiceRemote.ts
- [X] T009 [US1] `SupabasePracticeRepository` (ready ≤ 5 s, file série, domaines en attente persistés, push puis pull, topic/prepSeen → appareil) in src/services/syncedPractice.ts
- [X] T010 [US1] `createSessionPractice` + `supabaseUserId` (dernier uid connu) in src/services/sessionPractice.ts
- [X] T011 [US1] Injection : dépôt de session si Supabase configuré, sinon `localPractice` in src/services/ServicesProvider.tsx
- [X] T012 [P] [US1] Tests lignes in __tests__/practiceRows.test.ts ; client distant (tables, filtres, upsert on conflict id, erreurs) in __tests__/supabaseRemote.test.ts
- [X] T013 [US1] Tests synchronisation (appareil vierge, compte neuf, push, isolation des comptes) in __tests__/syncedPractice.test.ts ; sélection de session in __tests__/sessionPractice.test.ts

## Phase 4: User Story 2 — Fin de prise (P1)
- [X] T014 [US2] Payload de fin de prise `{ durationSec: round(spokenSec), tics }` in src/navigation/RootRouter.tsx
- [X] T015 [US2] Test : fin de prise ⇒ Mémoire avec durée/tics, jour fait, série in __tests__/rootRouter.test.tsx

## Phase 5: User Story 3 — Hors ligne (P2)
- [X] T016 [US3] Tests : écriture hors ligne immédiate, renvoi sans doublon, tirage n'écrase pas une modification en attente, lecture instantanée après synchronisation in __tests__/syncedPractice.test.ts

## Phase 6: Polish
- [X] T017 Point d'extension commenté + `SupabasePracticeRepository` exporté ; `.env.example` inchangé ; noSecrets vert
- [X] T018 Gates : `npx tsc --noEmit` (0) et `npm test` (100 %)
- [ ] T019 Manuel : quickstart scénarios 1–6 sur appareil avec migration appliquée

## Dependencies
Setup → Foundational → US1 (T007 → T008 → T009 → T010 → T011) → US2 → US3 → Polish. US2 et US3 dépendent de T004/T009.

## Parallel
T002 ∥ T003 ∥ T005 ; T007 ∥ T012 (lignes).

## Strategy
MVP = Phases 1–3 (compte synchronisé) ; US2 enrichit la fin de prise ; US3 verrouille le hors-ligne par tests.
