# Tasks: Critères obligatoires — compte, 5 états, sécurité, E2E

**Input**: Design documents from `specs/013-obligatoires-compte-etats-securite/`
**Tests**: demandés (gates tsc + Jest, test E2E).

## Phase 1: Setup
- [X] T001 Exclure `supabase/functions/**/index.ts` (Deno) de tsc dans tsconfig.json
- [X] T002 [P] Textes des états (`STATE_COPY` : « Chargement », « Chargement impossible », « Réessayer », « Aucune prise enregistrée », « Hors ligne », « Analyse impossible », « Fermer ») dans src/features/states/copy.ts

## Phase 2: Foundational
- [X] T003 [P] Hook `useLoad` (loading | error | ready, reload, rechargement au focus sans clignotement) dans src/features/states/useLoad.ts
- [X] T004 [P] Composants `Skeleton` (verre pulsé, Réduire les animations), `StateCard` (vide / erreur + Réessayer), `OfflinePill` dans src/ui/
- [X] T005 [P] `SyncStatus`, `onlineStatus`, `createSyncStatus`, `useOffline` (relance premier plan + 20 s) dans src/services/syncStatus.ts

## Phase 3: User Story 1 — Supprimer son compte (P1)
- [X] T006 [P] [US1] Migration `public.delete_own_account()` (security definer, search_path, droits) dans supabase/migrations/20261206000000_delete_account.sql
- [X] T007 [US1] `DeleteResult` + `deleteAccount()` (Mock) dans src/services/auth.ts ; RPC + signOut local dans src/services/supabaseAuth.ts
- [X] T008 [US1] `Store.clearAccount()` dans src/services/store.ts et test-utils/memoryStore.ts
- [X] T009 [US1] `PracticeRepository.reset()` : local (src/services/practice.ts), synchronisé fermé (src/services/syncedPractice.ts), session + `prise.uid` (src/services/sessionPractice.ts), mémoire (test-utils/memoryPractice.ts)
- [X] T010 [US1] `SessionActions.deleteAccount` (purge ordonnée ⇒ Seuil) dans src/navigation/session.tsx et src/navigation/RootRouter.tsx ; RPC branchée dans src/services/ServicesProvider.tsx
- [X] T011 [US1] Bouton « Supprimer le compte » + `Alert.alert` (confirmation, échec) dans src/screens/ProfileSheet.tsx
- [X] T012 [US1] Tests : __tests__/deleteAccount.test.ts (mock, Supabase, purge locale et synchronisée), __tests__/deleteMigration.test.ts (SQL : RLS, cascade, RPC)

## Phase 4: User Story 2 — 5 états (P1)
- [X] T013 [US2] Statut hors ligne rapporté à chaque passe et fermeture dans src/services/syncedPractice.ts ; `sync()` exposé par src/services/sessionPractice.ts ; `sync` dans `Services` (src/services/ServicesProvider.tsx)
- [X] T014 [US2] AtelierRoute via `useLoad` (src/navigation/AppTabs.tsx) ; AtelierScreen : `loading`, `error`, `onRetry`, carte vide, pastille (src/screens/AtelierScreen.tsx)
- [X] T015 [US2] TodayScreen : chargement réglages + sujet, squelettes, erreur, pastille, Onde inactive avant chargement (src/screens/TodayScreen.tsx)
- [X] T016 [US2] Profil : squelettes de tuiles, erreur + Réessayer, réglages inactifs avant chargement (src/screens/ProfileSheet.tsx)
- [X] T017 [US2] PriseRoute : étapes mémorisées, écran « Analyse impossible » (src/navigation/RootRouter.tsx)
- [X] T018 [US2] Tests : __tests__/loadStates.test.tsx, __tests__/syncStatus.test.ts, budget hors ligne dans __tests__/todayWords.test.ts, statut dans __tests__/syncedPractice.test.ts

## Phase 5: User Story 3 — Sécurité (P1)
- [X] T019 [P] [US3] Gestionnaire pur du proxy dans supabase/functions/groq-coach/handler.ts ; entrée Deno dans supabase/functions/groq-coach/index.ts
- [X] T020 [US3] En-têtes dynamiques et mode proxy (jeton de session) dans src/services/groq.ts, src/services/groqConfig.ts, src/services/ServicesProvider.tsx
- [X] T021 [P] [US3] Script de preuve RLS dans scripts/verify-rls.mjs
- [X] T022 [P] [US3] Checklist sécurité dans SECURITY.md ; `.env.example` (adresse du proxy)
- [X] T023 [US3] Tests : __tests__/groqProxy.test.ts (env node), mode proxy dans __tests__/groq.test.ts ; `noSecrets` étendu aux `.mjs`

## Phase 6: User Story 4 — E2E (P2)
- [X] T024 [P] [US4] Flux Maestro dans .maestro/parcours-principal.yaml
- [X] T025 [US4] Test Jest de bout en bout : parcours, chargement, vide, erreur, hors ligne, suppression dans __tests__/e2e.test.tsx

## Phase 7: Polish
- [X] T026 `npx tsc --noEmit` = 0 erreur ; `npm test` vert ; aucun secret stagé

## Dependencies
- Phase 2 avant US2 ; T007–T009 avant T010–T011 ; T013 avant T014–T015 ; US1–US3 avant T025.
- Parallèle : T006, T019, T021, T022, T024.

## Implementation Strategy
MVP = US1 (obligation légale) ; puis US2, US3, US4 ; gates après chaque phase.
