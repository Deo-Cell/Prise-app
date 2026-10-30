---
description: "Tasks — 009 finitions du Retour"
---

# Tasks: Finitions du Retour

## Phase 1: Foundational
- [X] T001 Jetons `fontHeight = 1.26` et `glyphLine(size)` ; `displayScore`/`displayTimer` ≥ `fontHeight` dans src/theme/theme.ts
- [X] T002 [P] Test : `lineHeight ≥ fontHeight × fontSize` pour `displayScore`, `displayTimer` ; `glyphLine` dans __tests__/theme.test.ts

## Phase 2: User Story 1 — Partition dense (P1)
- [X] T003 [US1] Tests : 62 mots et 3 tics pour 12 s / 120 s, horodatage sur la durée parlée, présence PREP inchangée dans __tests__/priseAnalysis.test.ts et __tests__/partition.test.ts
- [X] T004 [US1] Transcription complète dans `demoAnalysis` (suppression de `wordCount`) dans src/features/prise/analysis.ts
- [X] T005 [US1] Test écran : prise courte ⇒ 62 barres, 3 repères dans __tests__/retourScreen.test.tsx

## Phase 3: User Story 2 — Score entier (P1)
- [X] T006 [US2] Vérifier l'usage de `displayScore` sans surcharge d'interligne dans src/screens/RetourScreen.tsx

## Phase 4: User Story 3 — Lettres centrées (P2)
- [X] T007 [US3] Lettres des capsules et du « ? » : `lineHeight: glyphLine`, `includeFontPadding: false`, centrées dans src/ui/PrepCapsules.tsx
- [X] T008 [US3] Pastilles de la feuille Méthode PREP centrées de même dans src/screens/PrepSheet.tsx
- [X] T009 [US3] Test : interligne des lettres ≥ hauteur de police dans __tests__/retourScreen.test.tsx

## Phase 5: Polish
- [X] T010 `npx tsc --noEmit` (0) et `npm test` (100 %)
- [ ] T011 Scénarios manuels 1–4 de quickstart.md sur iPhone — manuel
