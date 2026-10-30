---
description: "Tasks — 004 navigation native Liquid Glass et saisie sans blocage"
---

# Tasks: Navigation native Liquid Glass et saisie clavier sans blocage

**Input**: `specs/004-native-nav-input-fix/` — plan.md, spec.md, research.md, data-model.md, contracts/interfaces.md, quickstart.md

**Tests**: requis (constitution III) — tests d'abord pour la logique pure.

## Phase 1: Setup

- [X] T001 Installer `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens` via `npx expo install` (package.json)
- [X] T002 Étendre `transformIgnorePatterns` à `@react-navigation/.*` et `react-native-screens` dans jest.config.js

## Phase 2: Foundational (bloquant)

- [X] T003 [P] Types de routes `RootStackParamList`, `TabParamList`, `SeuilStackParamList` + déclaration globale `ReactNavigation.RootParamList` dans src/navigation/types.ts
- [X] T004 [P] Test `rootScreens` (boot → aucun ; splash → Splash ; gate → Gate ; ready ∧ ¬signedIn → Seuil ; ready ∧ signedIn → Tabs, Prise, Profile) dans __tests__/rootScreens.test.ts
- [X] T005 Implémenter `rootScreens` dans src/navigation/rootScreens.ts
- [X] T006 [P] `navigationTheme(t)` (couleurs = tokens, `dark` selon `t.scheme`, polices Outfit) dans src/navigation/navTheme.ts
- [X] T007 [P] Contexte `SessionActions` (`signOut`, `startPrise`) + `useSessionActions` dans src/navigation/session.tsx
- [X] T008 [P] `SheetSurface` (native : rien ; recipe : `Glass thick` ; opaque : aplat `sheet`) dans src/ui/SheetSurface.tsx
- [X] T009 Réécrire src/navigation/RootRouter.tsx : lecture initiale inchangée, `NavigationContainer theme`, pile native racine à écrans conditionnels (`rootScreens`), `headerShown: false`, `animation: 'fade'`, `gestureEnabled: false` ; Splash et Gate en écrans

## Phase 3: User Story 1 — Saisie sans attente clavier (P1) 🎯 MVP

**Independent Test**: ouvrir la feuille e-mail, passer au code : un seul focus par champ, après la pose ; clavier fermé avec la feuille.

- [X] T010 [P] [US1] Test `createFocusGate` (prêt requis, une seule demande par apparition, ignoré si déjà focalisé, `reset`) dans __tests__/focusGate.test.ts
- [X] T011 [P] [US1] Test `sheetCommand` (email/code fermé → open ; autre ouvert → close ; sinon null) dans __tests__/sheetCommand.test.ts
- [X] T012 [P] [US1] Implémenter `createFocusGate` dans src/features/input/focusGate.ts
- [X] T013 [P] [US1] Implémenter `sheetCommand` dans src/features/seuil/sheetCommand.ts
- [X] T014 [US1] `useSheetSettled` (`transitionEnd` closing=false, filet `durations.sheet`) et `useFocusOnce(ref, ready)` (porte de focus) dans src/ui/useSettledFocus.ts
- [X] T015 [US1] `CodeBoxes` : retirer `autoFocus`, le `focus()` différé et le `Pressable` ; prop `ready?: boolean` (défaut `true`) → `useFocusOnce` dans src/screens/seuil/CodeBoxes.tsx
- [X] T016 [US1] Extraire machine d'états, e-mail, renvoi et actions (`onOnde`, `onFaceId`, `onSendCode`, `onCode`) dans `useSeuilController` + `SeuilControllerProvider` dans src/screens/seuil/useSeuilController.tsx
- [X] T017 [US1] `SeuilSheet` (formSheet) : étapes e-mail puis code dans la même feuille, champ e-mail sans `autoFocus` (`useFocusOnce` + `useSheetSettled`), `Keyboard.dismiss()` sur `transitionStart` closing et `beforeRemove`, `SCRIM` au démontage si étape email/code, `SheetSurface` dans src/screens/seuil/SeuilSheet.tsx
- [X] T018 [US1] `SeuilScreen` → `SeuilHome` : rendu depuis le contrôleur, ouverture/fermeture de la feuille par `sheetCommand`, plus de `Sheet` maison dans src/screens/SeuilScreen.tsx
- [X] T019 [US1] `SeuilFlow` : provider du contrôleur + pile native imbriquée (`SeuilHome`, `SeuilSheet` en `formSheet` `fitToContents`, rayon `radius.sheet`, fond transparent en mode natif) dans src/navigation/SeuilFlow.tsx
- [X] T020 [US1] Adapter __tests__/codeBoxes.test.tsx (focus unique, aucun `autoFocus`, `ready=false` ⇒ pas de focus)

## Phase 4: User Story 2 — Barre d'onglets système (P1)

**Independent Test**: mode natif ⇒ barre système à 2 libellés ; sinon Dock 003 ; onglet conservé.

- [X] T021 [P] [US2] Test `AppTabs` : mode recipe ⇒ Dock (`testID dock`, rôles `tab`) ; mode natif (mock `isLiquidGlassAvailable` vrai sur iOS) ⇒ pas de Dock, 2 onglets libellés dans __tests__/appTabs.test.tsx
- [X] T022 [US2] `AppTabs` : `createNativeBottomTabNavigator` (libellé seul, `tabBarLabelStyle` Outfit médium, teinte `ink`, `tabBarMinimizeBehavior: 'none'`, haptique sur `tabPress`) si mode natif, sinon `createBottomTabNavigator` + `tabBar` = `FloatingDock` (visible ⇔ route `Tabs` focalisée) ; `TodayRoute` (Sceau rafraîchi par `useFocusEffect`, `startPrise`, ouverture Profil) dans src/navigation/AppTabs.tsx
- [X] T023 [US2] Supprimer src/navigation/TabsShell.tsx et brancher `Tabs` → `AppTabs` dans src/navigation/RootRouter.tsx

## Phase 5: User Story 3 — Navigation système (P2)

**Independent Test**: tous les chemins mènent au bon écran ; Prise plein écran ; Profil en feuille système ; déconnexion → Seuil.

- [X] T024 [US3] Route `Prise` : `fullScreenModal`, `gestureEnabled: false`, `PrisePlaceholder` avec `route.params`, `Terminer` → `goBack` dans src/navigation/RootRouter.tsx
- [X] T025 [US3] `ProfileSheet` → `ProfileScreen` : contenu inchangé dans un `ScrollView` + `SheetSurface`, chargement au focus, `signOut` via `useSessionActions` dans src/screens/ProfileSheet.tsx
- [X] T026 [US3] Route `Profile` : `formSheet`, `sheetAllowedDetents: [1]`, `sheetGrabberVisible`, `sheetCornerRadius: radius.sheet` dans src/navigation/RootRouter.tsx
- [X] T027 [US3] Adapter __tests__/rootRouter.test.tsx (onglets via React Navigation, Dock masqué pendant la Prise, Profil, déconnexion, verrou)
- [X] T028 [US3] Adapter __tests__/floatingDock.test.tsx si l'API change (aucune modification attendue)

## Phase 6: Polish

- [X] T029 [P] App.tsx : vérifier l'ordre des providers (GestureHandlerRootView › SafeAreaProvider › ThemeProvider › NavigationContainer dans RootRouter)
- [X] T030 [P] Audit littéraux de style et budget de mots verts (__tests__/styleLiterals.test.ts, __tests__/wordBudget.test.ts)
- [X] T031 `npx tsc --noEmit` (exit 0) et `npm test` (100 %)
- [ ] T032 Scénarios manuels 1–14 de quickstart.md sur iOS 26 et iOS < 26 (development build) — manuel

## Dependencies

- Setup → Foundational → US1 → US2 → US3 → Polish. US1 dépend de T009 (pile racine) ; US2 et US3 partagent RootRouter.tsx (séquentiel).

## Parallel Example

- Phase 2 : T003, T004, T006, T007, T008 ensemble.
- US1 : T010–T013 ensemble, puis T014 → T019 séquentiels.

## Implementation Strategy

MVP = Phases 1–3 (saisie corrigée dans la feuille native). Puis US2 (barre système), US3 (Prise, Profil), Polish.
