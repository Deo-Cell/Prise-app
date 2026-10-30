# Implementation Plan: Navigation native Liquid Glass et saisie clavier sans blocage

**Branch**: `004-native-nav-input-fix` | **Date**: 2026-10-29 | **Spec**: [spec.md](./spec.md)

## Summary

1. **Saisie (US1)** : suppression des `autoFocus` et focus doublés ; un seul focus par apparition, après la pose de la feuille native (`transitionEnd`), via une porte de focus pure ; e-mail et code dans la même feuille pour ne jamais fermer le clavier entre les deux ; clavier fermé avec la feuille.
2. **Onglets (US2)** : React Navigation — barre d'onglets système (`createNativeBottomTabNavigator`, libellés seuls) sur iOS 26+ ; Dock 003 comme `tabBar` des onglets JS ailleurs (Q1 : B).
3. **Navigation (US3)** : pile native racine à écrans conditionnels (Splash, Gate, Seuil | Tabs, Prise plein écran, Profil en feuille système) ; Seuil imbriqué avec feuille e-mail/code native (Q2 : A).

## Technical Context

**Language/Version**: TypeScript ~6.0 strict, React 19.3, RN 0.88, Expo SDK 58

**Primary Dependencies**: + `@react-navigation/native` 7.5, `@react-navigation/native-stack` 7.21, `@react-navigation/bottom-tabs` 7.21 (dont `/unstable`), `react-native-screens` 4.30 ; existants : expo-glass-effect, RNGH 3.3, Reanimated 4.7

**Storage**: inchangé (Store, PracticeRepository, session Supabase)

**Testing**: Jest (jest-expo) + RNTL ; `transformIgnorePatterns` étendu ; logique pure isolée

**Target Platform**: iOS 26+ (barre et feuilles Liquid Glass système), iOS < 26 (Dock 003, feuilles système classiques), Android fonctionnel

**Project Type**: mobile-app (Expo, projet unique)

**Performance Goals**: transitions natives ; clavier prêt ≤ 300 ms après la pose de la feuille

**Constraints**: ≤ 12 mots (aucun en-tête ni retour visible) ; aucun `autoFocus` ; Reduce Motion / Transparency

**Scale/Scope**: 4 dépendances, ~8 modules nouveaux, 6 modifiés, `TabsShell` supprimé

## Constitution Check

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Aucun texte ajouté ; en-têtes masqués ; barre = 2 libellés existants. | ✅ |
| II. Design system | Barre et feuilles système (matériau iOS) au lieu des 3 couches sur iOS 26+ : extension de l'écart justifié en 003 (DESIGN.md §2) ; Dock 003 et recette conservés hors iOS 26 ; polices/couleurs de la barre = tokens. | ⚠️ justifié |
| III. Quality gates | Tests : focusGate, sheetCommand, rootScreens, onglets natifs/Dock, focus unique ; tests 001–003 adaptés ; `tsc` + `npm test`. | ✅ |
| IV. Zone du pouce / Dock | Navigation 2 onglets en bas, absente pendant la Prise ; Profil par le Sceau en feuille. | ✅ |
| V. Natif + haptique | Transitions natives (UI thread système) ; effleurement au changement d'onglet. | ✅ |

**Post-design re-check** : ✅ (II justifié ci-dessous).

## Project Structure

```text
specs/004-native-nav-input-fix/  plan.md research.md data-model.md quickstart.md contracts/interfaces.md tasks.md

src/
├── features/
│   ├── input/focusGate.ts         # NOUVEAU (pur)
│   └── seuil/sheetCommand.ts      # NOUVEAU (pur)
├── navigation/
│   ├── types.ts                   # NOUVEAU
│   ├── rootScreens.ts             # NOUVEAU (pur)
│   ├── session.tsx                # NOUVEAU (signOut, startPrise)
│   ├── navTheme.ts                # NOUVEAU
│   ├── AppTabs.tsx                # NOUVEAU (natif | Dock)
│   ├── SeuilFlow.tsx              # NOUVEAU (pile Seuil + feuille)
│   ├── RootRouter.tsx             # réécrit (NavigationContainer + pile native)
│   └── TabsShell.tsx              # SUPPRIMÉ
├── screens/
│   ├── SeuilScreen.tsx            # → SeuilHome (rendu) ; contrôleur extrait
│   ├── seuil/useSeuilController.tsx  # NOUVEAU (machine + actions, contexte)
│   ├── seuil/SeuilSheet.tsx       # NOUVEAU (e-mail puis code)
│   ├── seuil/CodeBoxes.tsx        # focus unique, sans Pressable
│   └── ProfileSheet.tsx           # → ProfileScreen (contenu de feuille native)
└── ui/
    ├── useSettledFocus.ts         # NOUVEAU
    ├── SheetSurface.tsx           # NOUVEAU
    └── FloatingDock.tsx           # inchangé (utilisé en tabBar)
__tests__/ focusGate, sheetCommand, rootScreens, appTabs (+ codeBoxes, rootRouter, floatingDock adaptés)
```

**Structure Decision**: la navigation vit dans `src/navigation` ; les règles (aiguillage, synchronisation feuille, focus) sont des fonctions pures testées ; les écrans ne connaissent que leurs callbacks ou `useSessionActions`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Constitution II — barre et feuilles système au lieu des 3 couches (iOS 26+) | Demande « 100 % natif » + DESIGN.md §2 ; lentille et réfraction système non reproductibles | Garder Dock/feuilles dessinés partout : contredit la demande ; conservés en repli (Q1 : B) |
| Deux navigateurs d'onglets (natif + JS) | Q1 : B impose le Dock 003 hors iOS 26 | Barre système partout : refusé par l'utilisateur (Q1) |
