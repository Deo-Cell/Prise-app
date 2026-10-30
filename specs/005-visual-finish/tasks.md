---
description: "Tasks — 005 finitions visuelles"
---

# Tasks: Finitions visuelles — cartes, Dock, Sceau

**Input**: `specs/005-visual-finish/` — plan.md, spec.md, research.md, data-model.md, contracts/interfaces.md

## Phase 1: Foundational

- [X] T001 Jetons : palette `cardBorder` (sombre `rgba(255,255,255,0.08)`, clair `rgba(11,10,18,0.06)`), `size.dockLabelLift: 5`, `size.sealInitial: 15` ; retirer `sealDot`, `sealDotOffset` dans src/theme/theme.ts

## Phase 2: User Story 1 — Cartes obsidienne lisses (P1)

- [X] T002 [US1] Test : aucun `glass-specular`, bordure hairline `cardBorder` (sombre et clair) dans __tests__/glass.test.tsx et __tests__/glassMode.test.tsx
- [X] T003 [US1] Retirer la vue `glass-specular` et utiliser `cardBorder` dans src/ui/Glass.tsx

## Phase 3: User Story 2 — Libellés du Dock centrés (P1)

- [X] T004 [US2] Vérifier `translateY: -size.dockLabelLift` (= 5) dans __tests__/floatingDock.test.tsx (src/ui/FloatingDock.tsx inchangé, jeton seul)

## Phase 4: User Story 3 — Initiale dans le Sceau (P2)

- [X] T005 [P] [US3] Test `initialOf` (minuscule, accent é → É, espaces en tête, emoji/graphème composé, vide/null → '') dans __tests__/initial.test.ts
- [X] T006 [P] [US3] Implémenter `initialOf` dans src/features/today/initial.ts
- [X] T007 [US3] `Seal` : disque dégradé radial `knob.from → knob.to`, initiale `type.titleS` à `size.sealInitial`, couleur `ink`, masquée à l'accessibilité, contour `cardBorder`, sans point magenta ni verre dans src/ui/Seal.tsx
- [X] T008 [US3] `TodayScreen` : prop `initial` transmise au Sceau dans src/screens/TodayScreen.tsx
- [X] T009 [US3] `TodayRoute` : lire `store.getProfile()` au focus, `initialOf(firstName)` dans src/navigation/AppTabs.tsx
- [X] T010 [US3] Test Sceau : initiale « A » pour Alex sur Aujourd'hui, label « Profil » dans __tests__/rootRouter.test.tsx

## Phase 5: Polish

- [X] T011 `npx tsc --noEmit` (exit 0) et `npm test` (100 %)
- [ ] T012 Scénarios manuels 1–6 de quickstart.md sur iPhone — manuel

## Dependencies

T001 → toutes ; T005/T006 parallèles ; T007 → T008 → T009 → T010.
