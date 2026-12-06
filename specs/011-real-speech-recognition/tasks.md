# Tasks: Reconnaissance vocale réelle

**Input**: plan.md, spec.md, research.md, data-model.md, contracts/
**Tests**: demandés (constitution III : algorithmes oratoires ; gates tsc + npm test).

## Phase 1: Setup
- [X] T001 Dépendance `expo-speech-recognition` 58.0.1 + plugin (permissions « micro » et « reconnaissance vocale » en français) in package.json, app.json
- [X] T002 Mock du module (indisponible, émetteur factice) in jest.setup.ts

## Phase 2: Foundational
- [X] T003 [P] Port `SpeechEngine` + `loadSpeechEngine()` (chargement paresseux, null si absent / indisponible) in src/services/speechEngine.ts
- [X] T004 [P] `NameResult` + `{ kind: 'denied' }`, `capturesAudio?` in src/services/nameRecognizer.ts ; `AnalysisInput.envelope?` in src/services/analyzer.ts

## Phase 3: User Story 1 — Prénom réel (P1)
- [X] T005 [P] [US1] `extractFirstName` (formules retirées, premier mot alphabétique, majuscules par partie, 40 car.) in src/features/seuil/firstName.ts
- [X] T006 [US1] `SpeechNameRecognizer` (permission ⇒ denied, fin 900 ms / 5 s / 6 s, volumechange ⇒ niveau, abort ⇒ cancelled, retentative sans on-device) in src/services/speechNameRecognizer.ts
- [X] T007 [US1] Contrôleur : pas d'enregistreur si `capturesAudio`, `denied` ⇒ `MIC_DENIED` in src/screens/seuil/useSeuilController.tsx
- [X] T008 [P] [US1] Tests prénom in __tests__/firstName.test.ts ; reconnaisseur avec faux moteur in __tests__/speechNameRecognizer.test.ts

## Phase 4: User Story 2 — Partition réelle (P1)
- [X] T009 [P] [US2] `TIC_PHRASES`, normalisation, `markTics` (plus longue d'abord, « genre de » exclu, fusion) in src/features/prise/tics.ts
- [X] T010 [US2] `mergeFinals`, `segmentsToTokens`, `buildResult` (silences ≥ 1 s, énergie 8 + 34·niveau, bandes 18/24/38/20, score 44 sans mot) in src/features/prise/transcript.ts
- [X] T011 [US2] `envelope()` (t = durée d'enregistrement, hors pause) in src/services/mic.ts, test-utils/fakeMic.ts, jest.setup.ts
- [X] T012 [US2] `transcribeFile` + `createSpeechAnalyzer` (45 s, repli démo, retentative sans on-device) in src/services/speechAnalyzer.ts
- [X] T013 [US2] Prise : `envelope` dans `PriseOutcome`, Onde au repos après « Terminer » in src/screens/PriseScreen.tsx ; transmission in src/navigation/RootRouter.tsx
- [X] T014 [P] [US2] Tests tics in __tests__/tics.test.ts ; transcription → résultat in __tests__/transcript.test.ts ; analyseur avec faux moteur in __tests__/speechAnalyzer.test.ts ; Retour sans mot in __tests__/retourScreen.test.tsx

## Phase 5: User Story 3 — Repli (P2)
- [X] T015 [US3] `selectSpeechServices` in src/services/speechSelection.ts ; injection in src/services/ServicesProvider.tsx
- [X] T016 [US3] Tests sélection (null ⇒ démo, moteur ⇒ réels) in __tests__/speechSelection.test.ts

## Phase 6: Polish
- [X] T017 Gates : `npx tsc --noEmit` (0) et `npm test` (100 %)
- [ ] T018 Manuel : prebuild iOS + quickstart scénarios 1–8 sur appareil

## Dependencies
Setup → Foundational → US1 ∥ US2 → US3 → Polish.

## Parallel
T003 ∥ T004 ; T005 ∥ T009 ; T008 ∥ T014.
