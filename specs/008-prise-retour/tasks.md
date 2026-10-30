---
description: "Tasks — 008 Prise et Retour"
---

# Tasks: Écran Prise en direct et écran Retour

**Input**: `specs/008-prise-retour/` — plan.md, spec.md, research.md, data-model.md, contracts/interfaces.md, quickstart.md

## Phase 1: Foundational

- [X] T001 Jetons Prise/Retour (tailles Onde 200, points, boutons, capsules, partition, bulle ; couleurs de répartition PREP `#A361FB` `#BE55E4` `#D34AC6` `#E440A3`) dans src/theme/theme.ts
- [X] T002 [P] Tests horloge + points PREP (`formatClock`, seuils `need − 0,04`) dans __tests__/priseClock.test.ts
- [X] T003 [P] Tests analyse (score clamp 44–96, déclic 4 cas, `cut = max(8, round(frac × 62))`, tics, présence) dans __tests__/priseAnalysis.test.ts
- [X] T004 [P] Tests partition (mot à une position, karaoké 5 mots, bande proportionnelle, fenêtre de tic [i−2 ; i+3], libellé de lecture) dans __tests__/partition.test.ts
- [X] T005 [P] Implémenter src/features/prise/clock.ts
- [X] T006 [P] Implémenter src/features/prise/analysis.ts (port de `makeRes`, `tokens`, `fillerIdx`, `segs`)
- [X] T007 [P] Implémenter src/features/prise/partition.ts
- [X] T008 Port `SpeechAnalyzer` + `demoAnalyzer` (src/services/analyzer.ts) et `analyzer` dans src/services/ServicesProvider.tsx
- [X] T009 `MicLevel` : `pause`, `resume`, `stop → uri`, préréglage HIGH_QUALITY dans src/services/mic.ts ; mock expo-audio (pause, uri, lecteur) dans jest.setup.ts
- [X] T010 `PracticeRepository` += `addHistory`, `markDone`, `getPrepSeen`, `setPrepSeen` dans src/services/practice.ts et test-utils/memoryPractice.ts ; tests dans __tests__/practice.test.ts
- [X] T011 Routes `Retour`, `Prep`, `Transcript` dans src/navigation/types.ts

## Phase 2: User Story 1 — Prise (P1) 🎯 MVP

- [X] T012 [US1] `PriseScreen` : sujet, Onde live, chrono, sous-titre, points, Pause/Lecture, Terminer, fin auto, pause en arrière-plan, enregistrement dans src/screens/PriseScreen.tsx
- [X] T013 [US1] Fin de prise : analyse, Mémoire, jour fait, défi coché, `replace('Retour')` dans src/navigation/RootRouter.tsx ; suppression de src/screens/PrisePlaceholder.tsx (type `PriseParams` déplacé dans src/navigation/types.ts)

## Phase 3: User Story 2 — Résultat (P1)

- [X] T014 [US2] `PrepCapsules` (présent/absent, force, pulsation, bulles 2,2 s, « ? » + anneau) dans src/ui/PrepCapsules.tsx
- [X] T015 [US2] `PrepSheet` (4 rangées, répartition idéale, « Essayer · 60 s ») dans src/screens/PrepSheet.tsx
- [X] T016 [US2] `RetourScreen` : sujet, score, déclic, capsules dans src/screens/RetourScreen.tsx

## Phase 4: User Story 3 — Partition (P2)

- [X] T017 [US3] `usePlayback` (lecture, pause, intervalle, position) dans src/ui/usePlayback.ts
- [X] T018 [US3] `Partition` (bande, barres, repères + bulle, tête, karaoké) dans src/ui/Partition.tsx ; Réécouter / Transcription dans src/screens/RetourScreen.tsx
- [X] T019 [US3] `TranscriptSheet` dans src/screens/TranscriptSheet.tsx

## Phase 5: User Story 4 — Enchaîner (P2)

- [X] T020 [US4] « Reprendre » / « → » (sujet suivant) dans src/screens/RetourScreen.tsx ; sujet relu au focus dans src/screens/TodayScreen.tsx

## Phase 6: Tests d'intégration & Polish

- [X] T021 Tests écran Prise (chrono, pause, points, Terminer) dans __tests__/priseScreen.test.tsx
- [X] T022 Tests écran Retour (score, déclic, capsules/bulles, « ? », Réécouter, repère, Transcription) dans __tests__/retourScreen.test.tsx
- [X] T023 Flux routeur (Onde → Prise → Terminer → Retour → « → » ; défi Atelier coché ; Mémoire ; Sceau) dans __tests__/rootRouter.test.tsx
- [X] T024 `npx tsc --noEmit` (0) et `npm test` (100 %) ; export iOS
- [ ] T025 Scénarios manuels 1–10 de quickstart.md — manuel

## Dependencies
T001 → tout ; T002–T007 parallèles ; T008–T011 → T012–T020 → T021–T024.
