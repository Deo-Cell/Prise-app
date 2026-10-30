# Implementation Plan: Fondations du design system, Splash et Seuil

|  |  |
| --- | --- |
|  |  |

**Branch**: `001-design-foundations-seuil` | **Date**: 2026-10-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-design-foundations-seuil/spec.md`

## Summary

Poser le socle visuel de Prise — tokens `theme.ts` (DESIGN.md §1.4 + typo §3 + mouvement §4), `ThemeProvider` sombre/clair, surface `Glass` 3 couches, fond `Ambient`, haptique nommée, l'Onde (`idle`/`live`, Skia + Reanimated) — puis les deux premiers écrans : Splash animé de 2,7 s et Seuil (prénom à la voix simulé sur micro réel, Face ID réel, e-mail + OTP simulé). Les services externes sont des ports remplaçables ; la session et le profil sont persistés localement pour sauter le Seuil au relancement.

## Technical Context

**Language/Version**: TypeScript ~6.0 (strict), React 19.3, React Native 0.88, Expo SDK 58

**Primary Dependencies**: déjà présents — `expo-blur`, `expo-linear-gradient`, `expo-haptics`, `expo-font`, `@expo-google-fonts/outfit`, `react-native-reanimated` 4.7.1, `react-native-worklets` 0.13.0, `react-native-safe-area-context`. À ajouter (`npx expo install`) — `@shopify/react-native-skia` 2.14.0, `expo-audio`, `expo-local-authentication`, `expo-secure-store`, `expo-splash-screen` ; dev — `jest-expo`, `jest`, `@testing-library/react-native`, `@types/jest`.

**Storage**: `expo-secure-store` (session, profil, préférence de thème) — voir [data-model.md](./data-model.md)

**Testing**: Jest via `jest-expo` + React Native Testing Library ; script `npm test` à créer

**Target Platform**: iOS 17+ iPhone portrait (Expo Go pour l'essentiel, development build pour Face ID) ; Android non ciblé mais non bloqué

**Project Type**: mobile-app (Expo, projet unique)

**Performance Goals**: 60/120 fps soutenus sur Splash, Seuil et Onde (SC-005) ; Splash 2,7 s ± 0,1 s ; relance avec session → Home < 3,5 s

**Constraints**: ≤ 12 mots visibles par écran ; zéro littéral de style hors `src/theme` ; animations sur le thread UI ; Reduce Motion respecté ; cibles ≥ 44 pt ; contraste ≥ 4,5:1

**Scale/Scope**: 3 écrans (Splash, Seuil, Home temporaire), ~9 composants UI de base, 5 ports de service

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Compte par étape dans [contracts/screens.md](./contracts/screens.md) : max 10. Zone d'actions masquée sous feuilles/panneau (sinon 16). Test automatisé du compteur. Erreurs sans texte (shake, haptique) ou ≤ 3 mots. | ✅ |
| II. Design system | Tous les tokens viennent de DESIGN.md §1.4/§3/§4 ; couleurs `glow.*` converties depuis l'oklch DESIGN.md (research R5), pas inventées. Glass = BlurView + LinearGradient + bordure spéculaire. Police Outfit seule, `tabular-nums` pour chiffres. Test d'audit des littéraux. | ✅ |
| III. Quality gates | `npx tsc --noEmit` + `npm test` dans la définition de terminé ; tests unitaires des algorithmes de cette fonctionnalité (machine Seuil, OTP mock, amplitude micro). Pas encore d'algorithme oratoire (tics, PREP, chrono) dans ce périmètre. | ✅ |
| IV. Zone du pouce | Actions du Seuil dans la zone basse de 150 px ; feuille e-mail ancrée en bas ; Onde (action « dire mon prénom ») au centre-bas. Dock absent (Splash/Seuil, conforme DESIGN.md §5.4). | ✅ |
| V. Natif 60/120 fps + haptique | Reanimated 4 / worklets ; Onde en Skia pilotée par shared values ; haptique sur chaque point de contact (contracts/screens.md). | ✅ |

**Post-design re-check (après Phase 1)** : ✅ aucune violation. Point de vigilance : la position de l'Onde sur le Seuil (centre, `flex:1`) est héritée du prototype ; son centre tombe autour de 55 % de la hauteur — elle n'est pas l'action *principale* du Seuil (ce sont Face ID / e-mail, dans les 40 % bas), donc conforme à IV.

## Project Structure

### Documentation (this feature)

```text
specs/001-design-foundations-seuil/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── design-system.md
│   ├── services.md
│   └── screens.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
App.tsx                         # polices, providers, RootRouter
app.json                        # userInterfaceStyle "automatic", plugins (skia n/a, local-auth, audio, secure-store, splash)
babel.config.js                 # react-native-worklets/plugin
jest.config.js / jest.setup.ts  # jest-expo + mocks Skia/Reanimated/expo-*

src/
├── theme/
│   ├── theme.ts                # dark, light, space, radius, type, motion (contrat design-system)
│   └── ThemeProvider.tsx       # useTheme, useThemePreference
├── ui/
│   ├── Glass.tsx  Ambient.tsx  Scrim.tsx  Sheet.tsx
│   ├── PillButton.tsx  TextButton.tsx  Logo.tsx
│   ├── Onde.tsx                # Skia + Reanimated
│   └── haptics.ts
├── services/
│   ├── mic.ts  nameRecognizer.ts  biometric.ts  auth.ts  store.ts
│   └── ServicesProvider.tsx
├── features/seuil/
│   ├── seuilMachine.ts         # reducer pur (data-model SeuilStep)
│   └── email.ts                # validation
├── screens/
│   ├── SplashScreen.tsx  SeuilScreen.tsx  HomePlaceholder.tsx
└── navigation/
    └── RootRouter.tsx          # boot → splash → seuil | home

__tests__/
├── seuilMachine.test.ts  mockAuth.test.ts  email.test.ts
├── micLevel.test.ts  wordBudget.test.ts  styleLiterals.test.ts
└── splashTimeline.test.ts
```

**Structure Decision**: projet Expo unique, code sous `src/` par couche (theme → ui → services → features → screens → navigation). Les dépendances ne vont que vers le bas. Les tests vivent dans `__tests__/` à la racine (convention jest-expo).

## Risques

| Risque | Mitigation |
|---|---|
| Face ID indisponible dans Expo Go iOS | Development build pour scénario 7 du quickstart ; en Expo Go `isAvailable()` → faux ⇒ repli e-mail (cas limite déjà spécifié). |
| Rendu `BlurView` différent du `backdrop-filter` du prototype | Ajuster `intensity` à l'œil sur device en gardant 40/70 comme base (DESIGN.md §1.2 l'autorise pour les couleurs, §2 pour les matériaux). |
| Écart hex vs oklch sur écran P3 | Hex de DESIGN.md font foi ; vérification visuelle SC-006. |

## Complexity Tracking

Aucune violation de la constitution à justifier.
