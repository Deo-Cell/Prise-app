# Implementation Plan: Écran Aujourd'hui, Sceau profil et Floating Glass Dock

**Branch**: `002-aujourdhui-dock-profil` | **Date**: 2026-10-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-aujourdhui-dock-profil/spec.md`

## Summary

Remplacer l'écran temporaire Home de 001 par la coque à onglets : écran Aujourd'hui (sujet du jour + ↻, molettes Durée/Niveau persistantes, Onde 140 qui lance la prise), Floating Glass Dock à 2 onglets (Atelier temporaire), Sceau avec anneau 72 %/100 % ouvrant la feuille Profil (empreinte, dalles démo, semaine, réglages Face ID / Coach / Thème, déconnexion). Données locales derrière un nouveau port `PracticeRepository` pour brancher Supabase plus tard ; verrou Face ID optionnel après le Splash.

## Technical Context

**Language/Version**: TypeScript ~6.0 strict, React 19.3, React Native 0.88, Expo SDK 58

**Primary Dependencies**: existants (Reanimated 4.7 + worklets, Skia 2.14, expo-blur, expo-linear-gradient, expo-haptics, expo-secure-store, expo-local-authentication, safe-area-context) ; **à ajouter** : `react-native-gesture-handler` ~3.3.0 (glissé de la feuille). `@supabase/supabase-js` présent mais non branché ici.

**Storage**: `expo-secure-store` via `PracticeRepository` (clés `prise.practice`, `prise.prefs`, `prise.topic`, `prise.stats`) + `Store.clearSession()`

**Testing**: Jest (jest-expo) + RNTL 14, mocks 001 étendus (gesture-handler)

**Target Platform**: iOS 17+ iPhone portrait (Expo Go ; development build pour Face ID)

**Project Type**: mobile-app (Expo, projet unique)

**Performance Goals**: 60/120 fps sur indicateur, aiguilles, feuille, Onde ; réaction au toucher < 100 ms (SC-005)

**Constraints**: ≤ 12 mots sur Aujourd'hui (feuille Profil exemptée, FR-022) ; zéro littéral de couleur hors `src/theme` ; actions dans les 40 % bas ; Reduce Motion ; cibles ≥ 44 pt

**Scale/Scope**: 1 écran réel + 2 temporaires, 5 composants UI, 1 port de service, extension du routeur

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Aujourd'hui = 8 mots hors sujet (contracts/ui.md), test automatisé. Feuille Profil = texte à la demande dans une feuille de verre (exception explicite de I, validée en clarification) : libellés et valeurs uniquement. ↻ sans texte. | ✅ |
| II. Design system | Valeurs DESIGN.md §5.4/§5.5/§6 ; 4 couleurs ajoutées issues du prototype (`knob`, `needle`, `switchKnob`) — références visuelles autorisées par CLAUDE.md règle 2 ; centralisées dans `theme.ts`. Verre 3 couches réutilisé. | ✅ |
| III. Quality gates | Tests unitaires de toute la logique pure (cycles, sujet du jour, formats, semaine, repository, routage) ; `tsc` + `npm test` en fin de chaque phase. | ✅ |
| IV. Zone du pouce | Onde (action principale), molettes et Dock dans les 40 % bas ; Dock 2 onglets, masqué pendant la prise ; Profil via le Sceau en en-tête ouvrant une feuille de verre — exactement IV. | ✅ |
| V. Natif + haptique | Indicateur, aiguilles, interrupteurs, feuille sur le thread UI (Reanimated + gesture-handler) ; grammaire haptique §4 sur chaque contact. | ✅ |

**Post-design re-check** : ✅. Note : la troisième dalle reste « Tics » (DESIGN.md §5.5) ; le niveau demeure sur sa molette.

## Project Structure

### Documentation (this feature)

```text
specs/002-aujourdhui-dock-profil/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/ (services.md, ui.md)
├── checklists/requirements.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
App.tsx                             # + GestureHandlerRootView
src/
├── theme/theme.ts                  # + knob, needle, switchKnob, dockShadow, tailles R6
├── services/
│   ├── practice.ts                 # NOUVEAU — PracticeRepository + localPractice
│   ├── store.ts                    # + clearSession()
│   └── ServicesProvider.tsx        # + practice
├── features/today/
│   ├── topics.ts                   # 5 sujets + topicOfDay()
│   ├── dials.ts                    # cycles + progression + angle
│   └── profileStats.ts             # formats, weekDots, sealProgress
├── ui/
│   ├── FloatingDock.tsx  Dial.tsx  Seal.tsx  Switch.tsx
│   └── Sheet.tsx                   # + top, handle, dismissOnDrag, scrollable
├── screens/
│   ├── TodayScreen.tsx  ProfileSheet.tsx
│   ├── AtelierPlaceholder.tsx  PrisePlaceholder.tsx
│   └── HomePlaceholder.tsx         # SUPPRIMÉ (remplacé par la coque)
└── navigation/
    ├── RootRouter.tsx              # + gate, app, prise, signOut
    └── TabsShell.tsx               # onglets montés + Dock + ProfileSheet

__tests__/
├── dials.test.ts  topics.test.ts  profileStats.test.ts  practice.test.ts
├── todayWords.test.ts  rootRouter.test.tsx (étendu)
```

**Structure Decision**: même découpage par couches que 001 ; la logique de l'écran vit dans `src/features/today/` (pure, testée), les composants visuels génériques dans `src/ui/`.

## Risques

| Risque | Mitigation |
|---|---|
| API de gesture-handler v3 différente de v2 | Vérifier l'API installée avant d'écrire le geste ; repli : PanResponder + Reanimated |
| Sujet long débordant sur les molettes (petits écrans) | `numberOfLines={5}` + `adjustsFontSizeToFit` + espace flexible compressible |
| Valeurs démo confondues avec des vraies | Drapeau `seeded` et implémentation isolée dans `localPractice` ; remplacement par Supabase sans toucher l'UI |

## Complexity Tracking

Aucune violation de la constitution à justifier.
