# Implementation Plan: Déblocage OTP du Seuil, Liquid Glass natif et thème iOS en temps réel

**Branch**: `003-otp-glass-theme` | **Date**: 2026-10-29 | **Spec**: [spec.md](./spec.md) | **Directives**: [directives.md](./directives.md)

## Summary

1. **OTP** : brancher le Seuil sur Supabase Auth (code e-mail 6 chiffres) via un `SupabaseAuthService` derrière le port `AuthService` existant, mock conservé sans identifiants ; `CodeBoxes` avec `TextInput` couvrant (D1) ; renvoi à 60 s ; déconnexion révoquée côté service.
2. **Thème** : `ThemeProvider` sur `Appearance.addChangeListener` + relecture au retour au premier plan (D3) ; rangée Thème Système / Sombre / Clair.
3. **Liquid Glass** : `expo-glass-effect` (`GlassView`, `GlassContainer`) sur iOS 26+ via `useGlassMode()` dans `Glass` (D2), repli 3 couches et opaque ; Dock en verre avec lentille glissable au doigt (étirement + soulèvement).

## Technical Context

**Language/Version**: TypeScript ~6.0 strict, React 19.3, RN 0.88, Expo SDK 58

**Primary Dependencies**: + `expo-glass-effect` ~58.0.5 (installé), + `react-native-url-polyfill` ; existants : `@supabase/supabase-js` 2.118, RNGH 3.3, Reanimated 4.7, Skia, expo-blur, expo-secure-store

**Storage**: session Supabase via l'adaptateur SecureStore de `src/services/supabase.ts` ; `Store` / `PracticeRepository` inchangés

**Testing**: Jest (jest-expo) + RNTL ; client Supabase injecté (faux `auth`) ; mock `expo-glass-effect`

**Target Platform**: iOS (Liquid Glass ≥ iOS 26, development build) ; repli iOS < 26 / Android

**Project Type**: mobile-app (Expo, projet unique)

**Performance Goals**: glissé du Dock et animations à la fréquence native ; thème appliqué < 1 s

**Constraints**: aucune clé dans le dépôt ; ≤ 12 mots (Seuil inchangé) ; Reduce Motion / Reduce Transparency

**Scale/Scope**: 1 service, 2 hooks, 4 composants modifiés, 1 module de logique pure

## Constitution Check

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Aucun texte ajouté au Seuil ; « Système » dans la feuille Profil (exemptée, 002 FR-022). | ✅ |
| II. Design system | Natif sur iOS 26+ ≠ « 3 couches » littérales : **écart justifié** (DESIGN.md §2 le prescrit) ; bordure, rayon, teinte du thème conservés ; 1 token ajouté (`glassTint`). | ⚠️ justifié |
| III. Quality gates | Tests de tout le neuf (service, mapping d'erreurs, lentille, thème, mode verre, saisie) ; `tsc` + `npm test`. | ✅ |
| IV. Zone du pouce | Dock inchangé en position ; geste ajouté dans la zone basse. | ✅ |
| V. Natif + haptique | Glissé sur le thread UI (RNGH + Reanimated) ; effleurement au changement d'onglet. | ✅ |

**Post-design re-check** : ✅ (II justifié ci-dessous).

## Project Structure

```text
specs/003-otp-glass-theme/  plan.md research.md data-model.md quickstart.md directives.md contracts/interfaces.md tasks.md

src/
├── services/
│   ├── auth.ts                # + signOut(), resendAfterMs 60 s
│   ├── supabase.ts            # + url-polyfill, isSupabaseConfigured
│   ├── supabaseAuth.ts        # NOUVEAU
│   └── ServicesProvider.tsx   # choix Supabase | mock
├── theme/
│   ├── theme.ts               # + glassTint
│   └── ThemeProvider.tsx      # Appearance listener + AppState
├── features/dock/lens.ts      # NOUVEAU (pur)
├── ui/
│   ├── glassMode.ts           # NOUVEAU
│   ├── Glass.tsx              # rendu natif / recette / opaque
│   └── FloatingDock.tsx       # GlassContainer + lentille glissable
├── screens/
│   ├── SeuilScreen.tsx        # resendAfterMs du service
│   ├── seuil/CodeBoxes.tsx    # TextInput couvrant (D1)
│   └── ProfileSheet.tsx       # Thème 3 états
└── navigation/RootRouter.tsx  # signOut côté service
__tests__/ supabaseAuth, authSelection, lens, themeLive, glassMode, codeBoxes, noSecrets (+ mises à jour)
```

**Structure Decision**: mêmes couches que 001/002 ; logique pure isolée (`lens.ts`, mapping d'erreurs) pour les tests.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Constitution II — matériau natif au lieu des 3 couches sur iOS 26+ | Demande explicite + DESIGN.md §2 (« préférer les matériaux natifs Liquid Glass si exposés ») ; la réfraction réelle n'est pas reproductible en JS | Garder 3 couches partout : ne livre pas le « vrai Liquid Glass » demandé ; la recette reste le repli hors iOS 26 |
