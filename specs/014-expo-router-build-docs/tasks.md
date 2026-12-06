# Tasks: Expo Router, build installable et documentation

## Phase 1: Setup
- [X] T001 Installer expo-router, expo-linking, expo-constants (`npx expo install`) ; `main: expo-router/entry` dans package.json ; `scheme` + plugin dans app.json ; supprimer App.tsx et index.ts

## Phase 2: Foundational
- [X] T002 [P] `handoff`, `useHandoff`, liens `routes` dans src/navigation/handoff.ts
- [X] T003 [P] `finishPrise` dans src/navigation/priseFinish.ts
- [X] T004 `RootStateProvider` (phase, session, actions) dans src/navigation/rootState.tsx
- [X] T005 `AppProviders` (ex-App.tsx) dans src/navigation/AppProviders.tsx ; `RootStack` (gardes, présentations, thème) dans src/navigation/RootStack.tsx
- [X] T006 Imports de navigation vers expo-router (useLoad, useSealState, navTheme, tabIcons, useSettledFocus, SeuilScreen, SeuilSheet, types)

## Phase 3: US1 — Navigation par fichiers (P1)
- [X] T007 [US1] src/app/_layout.tsx, splash.tsx, gate.tsx
- [X] T008 [US1] src/app/seuil/_layout.tsx, index.tsx, sheet.tsx
- [X] T009 [US1] src/app/(tabs)/_layout.tsx (NativeTabs / Tabs + Dock), index.tsx, atelier.tsx
- [X] T010 [US1] src/app/prise.tsx, prise-error.tsx, retour.tsx, prep.tsx, transcript.tsx, coach.tsx, profile.tsx
- [X] T011 [US1] Supprimer src/navigation/RootRouter.tsx, AppTabs.tsx, SeuilFlow.tsx
- [X] T012 [US1] test-utils/renderApp.tsx ; migrer __tests__/rootRouter.test.tsx, appTabs.test.tsx, e2e.test.tsx ; test handoff

## Phase 4: US2 — Build installable (P1)
- [X] T013 [P] [US2] eas.json (development, preview, production)

## Phase 5: US3 — Documentation (P1)
- [X] T014 [P] [US3] README.md complet
- [X] T015 [P] [US3] DOC_IA.md
- [X] T016 [P] [US3] .maestro/README.md (build EAS + Maestro) ; en-tête du flux

## Phase 6: Polish
- [X] T017 `npx tsc --noEmit` 0 ; `npm test` vert ; `npx expo-doctor` ; `npx expo prebuild --platform ios --clean`

## Dependencies
T001 ⇒ T002–T006 ⇒ US1 ⇒ T017 ; US2 et US3 parallèles à US1.
