# Implementation Plan: Finitions visuelles — cartes, Dock, Sceau

**Branch**: `005-visual-finish` | **Date**: 2026-10-29 | **Spec**: [spec.md](./spec.md)

## Summary

Retirer le liseré blanc des cartes au profit d'un contour fin `cardBorder` ; remonter les libellés du Dock de 5 ; remplacer le point du Sceau par l'initiale du prénom sur un disque dégradé net (research R1–R3).

## Technical Context

**Language/Version**: TypeScript ~6.0 strict, React 19.3, RN 0.88, Expo SDK 58
**Primary Dependencies**: existants (Skia, Reanimated, React Navigation) — aucune ajoutée
**Storage**: lecture du profil existant (`store.getProfile`)
**Testing**: Jest + RNTL
**Target Platform**: iOS / Android
**Project Type**: mobile-app
**Constraints**: jetons uniquement ; ≤ 12 mots ; a11y du Sceau inchangée
**Scale/Scope**: 1 fonction pure, 4 composants, 3 jetons

## Constitution Check

| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Initiale = glyphe d'identité ; budget d'Aujourd'hui = 8. | ✅ |
| II. Design system | Jetons ajoutés (`cardBorder`, `dockLabelLift`, `sealInitial`) ; liseré spéculaire retiré sur demande explicite — écart justifié. | ⚠️ justifié |
| III. Quality gates | Tests `initialOf`, Glass sans liseré, Sceau, Dock ; `tsc` + `npm test`. | ✅ |
| IV. Pouce | Inchangé. | ✅ |
| V. Natif + haptique | Inchangé. | ✅ |

## Project Structure

```text
src/features/today/initial.ts   # NOUVEAU (pur)
src/theme/theme.ts              # cardBorder, dockLabelLift 5, sealInitial ; − sealDot, sealDotOffset
src/ui/Glass.tsx                # − liseré, bordure cardBorder
src/ui/Seal.tsx                 # disque dégradé + initiale
src/screens/TodayScreen.tsx     # prop initial
src/navigation/AppTabs.tsx      # TodayRoute lit le prénom au focus
__tests__/ initial, glass, seal (+ floatingDock, glassMode, rootRouter)
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Constitution II / DESIGN.md §2 — suppression du liseré spéculaire | Demande explicite pour coller à la maquette Claude Design | Liseré atténué : la coupure reste visible, refusé |
