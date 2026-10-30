---
description: "Tasks — 006 icônes barre d'onglets native (Dock iOS)"
---

# Tasks: 006 — Icônes de la barre d'onglets native

**Input**: `specs/006-native-dock-icons/` — spec.md, plan.md, `design-reference/icons/`

## Phase 1: Assets & Setup
- [X] T001 Préparer les assets d'icônes dans `assets/icons/` à partir de `design-reference/icons/` (today, today-selected, atelier, atelier-selected)
- [X] T002 Vérifier que `tabBarActiveTintColor: t.magenta` est bien configuré sur `NativeTabs.Navigator` dans `src/navigation/AppTabs.tsx`

## Phase 2: Implémentation
- [X] T003 Configurer `tabBarIcon` sur l'onglet `Today` dans `src/navigation/AppTabs.tsx` avec bascule inactif (contour) / actif (plein)
- [X] T004 Configurer `tabBarIcon` sur l'onglet `Atelier` dans `src/navigation/AppTabs.tsx` avec bascule inactif (contour) / actif (plein)

## Phase 3: Tests & Vérification
- [X] T005 Mettre à jour les tests unitaires dans `__tests__/appTabs.test.tsx` pour valider les icônes
- [X] T006 Exécuter `npx tsc --noEmit` (0 erreur) et `npm test` (100% passants)
- [X] T007 Vérifier visuellement sur simulateur iOS que la pastille de sélection contient l'icône et le label parfaitement centrés
