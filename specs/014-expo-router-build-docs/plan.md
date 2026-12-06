# Implementation Plan: Expo Router, build installable et documentation

**Branch**: `014-expo-router-build-docs` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

## Summary
Point d'entrée `expo-router/entry` ; `src/app/_layout.tsx` = `AppProviders` (polices, splash natif, gestes, zones sûres, thème, services) + `RootStack` (`Stack` du routeur, groupes `Stack.Protected` dérivés de `rootScreens`, options de présentation reprises de `RootRouter`). État de démarrage et actions de session dans `RootStateProvider`. Onglets `(tabs)` : `NativeTabs` du routeur (iOS 26, icônes `src` contour / plein) ou `Tabs` + Dock en `tabBar`. Passage de données lourdes par `handoff` (clé ⇒ objet en mémoire). Fin de Prise factorisée (`finishPrise`) pour `prise` et `prise-error`. `eas.json` à 3 profils ; README et DOC_IA ; tests de routage migrés vers `renderRouter` (research R1–R7).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 · **Primary Dependencies**: expo-router ~58.0.34 (React Navigation embarqué), expo-linking, expo-constants · **Storage**: inchangé · **Testing**: Jest + `expo-router/testing-library` (`renderRouter` avec `appDir: 'src/app'` et surcharge du `_layout`) · **Target Platform**: iOS (prioritaire), Android · **Project Type**: mobile-app · **Performance Goals**: transitions natives inchangées · **Constraints**: écrans réutilisés tels quels ; ≤ 12 mots ; aucune couleur littérale ; aucun secret dans `eas.json` · **Scale/Scope**: 17 fichiers de routes, 5 modules de navigation, 3 tests de routage migrés, 3 documents

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — écrans inchangés ; tests de budget inchangés | ✅ |
| II. Design system — mêmes composants ; thème de navigation dérivé des tokens | ✅ |
| III. Quality gates — tsc, Jest (routeur, E2E, onglets), prebuild | ✅ |
| IV. Zone du pouce — inchangée ; Dock / barre système en bas | ✅ |
| V. Animations UI thread — inchangées (Reanimated) ; transitions natives de la pile | ✅ |

Re-check post-design : ✅.

## Project Structure
```text
package.json (main: expo-router/entry) · app.json (scheme, plugin expo-router) · eas.json
src/app/_layout.tsx                 # AppProviders + RootStack
src/app/splash.tsx, gate.tsx
src/app/seuil/_layout.tsx, index.tsx, sheet.tsx
src/app/(tabs)/_layout.tsx, index.tsx, atelier.tsx
src/app/prise.tsx, prise-error.tsx, retour.tsx, prep.tsx, transcript.tsx, coach.tsx, profile.tsx
src/navigation/AppProviders.tsx     # ex-App.tsx
src/navigation/RootStack.tsx        # pile racine, gardes, présentations
src/navigation/rootState.tsx        # phase, session, actions (ex-RootRouter)
src/navigation/handoff.ts           # clé ⇒ objet en mémoire, liens typés (routes)
src/navigation/priseFinish.ts       # étapes de fin de prise (analyse, Mémoire, jour, défi)
supprimés : App.tsx, index.ts, RootRouter.tsx, AppTabs.tsx, SeuilFlow.tsx
test-utils/renderApp.tsx            # renderRouter + services de test
README.md, DOC_IA.md, .maestro/README.md
```

## Complexity Tracking
| Choix | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `handoff` en mémoire | les paramètres du routeur sont des chaînes d'URL | sérialiser résultat + mots dans l'URL : lourd, fragile |
| `NativeTabs` du routeur | le routeur embarque sa propre React Navigation | `createNativeBottomTabNavigator` de `@react-navigation` : contexte de navigation différent, plantage |
