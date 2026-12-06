# Tasks: Coach IA, compte à rebours et sujets philosophiques

**Input**: plan.md, spec.md, research.md, data-model.md, contracts/
**Tests**: demandés (constitution III ; gates tsc + npm test).

## Phase 1: Setup
- [X] T001 `EXPO_PUBLIC_GROQ_API_KEY=` (+ `EXPO_PUBLIC_GROQ_BASE_URL=` commentée) in .env.example ; motif `gsk_…` in __tests__/noSecrets.test.ts
- [X] T002 [P] Générateur du signal (sinus 1 046 Hz, ~150 ms) in scripts/make-final-cue.js ⇒ assets/sounds/final.wav

## Phase 2: Foundational
- [X] T003 [P] `PriseResult.coach?`, `scoreOf` ⇒ `strictScore`, `declicOf(parts, tics, { short })` (« Trop court : allez au bout du temps. », déclics ≤ 7 mots) in src/features/prise/analysis.ts
- [X] T004 [P] `strictScore` (contenu 40, structure 25, fluidité 20, complétude 15, plafonds « aucune parole 0 ; < 25 % 35 ; < 50 % 55 ; < 75 % 75 ; < 30 mots 40 ; pertinence < 0,4 45 ; < 0,6 60 ; sans coach 84 ; 85+ conditionnel ») in src/features/prise/scoring.ts
- [X] T005 `AnalysisInput.topic?`, `level?` in src/services/analyzer.ts ; transmission in src/navigation/RootRouter.tsx

## Phase 3: User Story 1 — Compte à rebours (P1)
- [X] T006 [US1] `FINAL_SEC`, `inFinal`, `crossesFinal` in src/features/prise/clock.ts
- [X] T007 [US1] Signal unique (son + Impact), chrono magenta in src/screens/PriseScreen.tsx
- [X] T008 [P] [US1] Tests compte à rebours in __tests__/priseClock.test.ts ; Prise (son joué une fois, couleur) in __tests__/priseScreen.test.tsx

## Phase 4: User Story 2 — Analyse rapide (P1)
- [X] T009 [US2] `createGroqClient`, `withTimeout`, `whisperTokens` (hallucinations ⇒ []) in src/services/groq.ts
- [X] T010 [US2] `groqEnv`, `isGroqConfigured`, `loadGroq` in src/services/groqConfig.ts
- [X] T011 [US2] `ANALYSIS_TIMEOUT_MS = 10_000` in src/services/speechAnalyzer.ts
- [X] T012 [US2] Onde `busy` (`pulse`) in src/ui/ondeMath.ts, src/ui/Onde.tsx ; Prise : `busy` après « Terminer »
- [X] T013 [P] [US2] Tests client (requêtes multipart / JSON, erreurs, délai) in __tests__/groq.test.ts

## Phase 5: User Story 3 — Coach (P1)
- [X] T014 [US3] `coachMessages`, `parseCoach`, `partsFromCoach`, `applyCoach`, `prepSpans`, `fitsDeclic` in src/features/prise/coach.ts
- [X] T015 [US3] `createGroqAnalyzer` (Groq 8 s ⇒ coach 10 s ; repli) in src/services/groqAnalyzer.ts ; `selectSpeechServices(engine, groq)` in src/services/speechSelection.ts ; injection in src/services/ServicesProvider.tsx
- [X] T016 [US3] Bouton « Coach » in src/screens/RetourScreen.tsx ; feuille in src/screens/CoachSheet.tsx ; route `Coach` in src/navigation/types.ts, src/navigation/RootRouter.tsx
- [X] T017 [P] [US3] Tests coach in __tests__/coach.test.ts ; analyseur et sélection in __tests__/groqAnalyzer.test.ts ; parcours in __tests__/rootRouter.test.tsx ; Retour / feuille in __tests__/retourScreen.test.tsx ; budget in __tests__/priseWords.test.ts

## Phase 6: User Story 4 — Barème strict (P2)
- [X] T018 [US4] `buildResult` : barème strict, `SCORE_EMPTY = 0`, déclic « trop court » in src/features/prise/transcript.ts ; démonstration in src/features/prise/analysis.ts
- [X] T019 [P] [US4] Tests barème in __tests__/scoring.test.ts ; mise à jour __tests__/priseAnalysis.test.ts, __tests__/transcript.test.ts

## Phase 7: User Story 5 — Sujets (P3)
- [X] T020 [US5] 28 questions (U+202F avant « ? ») in src/features/today/topics.ts
- [X] T021 [P] [US5] Tests in __tests__/topics.test.ts ; __tests__/rootRouter.test.tsx

## Phase 8: Polish
- [X] T022 Gates : `npx tsc --noEmit` (0) et `npm test` (100 %)
- [X] T023 Manuel : quickstart scénarios 1–8 sur appareil

## Dependencies
Setup → Foundational → US1 ∥ US2 → US3 → US4 → US5 → Polish.

## Parallel
T002 ∥ T003 ∥ T004 ; T008 ∥ T013 ; T017 ∥ T019 ∥ T021.
