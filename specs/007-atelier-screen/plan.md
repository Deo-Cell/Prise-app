# Implementation Plan: Écran Atelier — stations, défis et Mémoire

**Branch**: `007-atelier-screen` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

## Summary

Remplacer `AtelierPlaceholder` par `AtelierScreen` : en-tête (titre L + Sceau partagé), carrousel de 6 stations teintées avec anneau de progression, défis de la station sélectionnée (statut, titre, durée) qui lancent la prise, Mémoire des 3 dernières prises. Logique pure dans `src/features/atelier`, persistance par `PracticeRepository` (graines du prototype), achèvement d'un défi au « Terminer » de la prise (research R1–R5).

## Technical Context

**Language/Version**: TypeScript ~6.0 strict, React 19.3, RN 0.88, Expo SDK 58
**Primary Dependencies**: existants — Skia (anneaux), expo-linear-gradient, lucide-react-native (cadenas), React Navigation
**Storage**: SecureStore via `localPractice` (`prise.atelier`, `prise.history`)
**Testing**: Jest + RNTL ; logique pure testée ; parcours via `rootRouter`
**Target Platform**: iOS / Android
**Project Type**: mobile-app
**Performance Goals**: défilements natifs ; aucun aléa au rendu (signatures déterministes)
**Constraints**: jetons uniquement ; Atelier exempté de la règle des 12 mots (Q1 : A)
**Scale/Scope**: 2 modules purs, 1 écran, 3 composants UI, 1 hook, extension du dépôt

## Constitution Check

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Atelier exempté (Q1 : A), comme la feuille Profil ; aucun texte d'explication. | ⚠️ justifié |
| II. Design system | Teintes §1.3 en jetons, verre + teinte §2, rayons/tailles en jetons. | ✅ |
| III. Quality gates | Tests : statuts, achèvement/déblocage, signature, dates, dépôt, écran. | ✅ |
| IV. Pouce | Défis (action principale) sous le carrousel ; Dock conservé. | ✅ |
| V. Natif + haptique | Défilements natifs ; cran (station), impact (verrouillé, lancement). | ✅ |

## Project Structure

```text
src/features/atelier/stations.ts   # NOUVEAU (pur)
src/features/atelier/memory.ts     # NOUVEAU (pur)
src/services/practice.ts           # + getAtelier / setAtelier / getHistory
test-utils/memoryPractice.ts       # idem en mémoire
src/theme/theme.ts                 # + stationColor, onAccent, tailles Atelier
src/ui/StationCard.tsx, DefiRow.tsx, MemoryCard.tsx   # NOUVEAUX
src/screens/AtelierScreen.tsx      # NOUVEAU (remplace AtelierPlaceholder)
src/screens/PrisePlaceholder.tsx   # PriseParams.defi
src/navigation/useSealState.ts     # NOUVEAU (Aujourd'hui + Atelier)
src/navigation/AppTabs.tsx         # AtelierRoute
src/navigation/RootRouter.tsx      # PriseRoute : achèvement du défi
__tests__/ atelierStations, atelierMemory, atelierScreen (+ rootRouter, practice)
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Constitution I sur Atelier | DESIGN.md §6 et le prototype définissent un catalogue (stations, défis, Mémoire) | Masquer titres et sujets : rejeté par l'utilisateur (Q1 : A) |
