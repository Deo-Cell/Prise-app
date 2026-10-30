# Feature Specification: 006 — Icônes de la barre d'onglets native (Dock iOS)

**Feature Branch**: `006-native-dock-icons`
**Created**: 2026-10-29
**Status**: Ready for implementation / delegation to Claude Code with Spec Kit
**Input**: DESIGN.md §5.4 (mis à jour par Claude Design), dossier `design-reference/icons/` (4 SVG custom).

---

## 1. Contexte & Problème Résolu

### Constat
Sur iPhone avec `NativeTabs` (`createNativeBottomTabNavigator` de `@react-navigation/bottom-tabs/unstable`), les libellés « Aujourd'hui » et « Atelier » apparaissaient anormalement bas dans la pastille/lentille du Dock (décalage vers le bas d'environ 10 pt).

### Cause racine identifiée
`NativeTabs` s'appuie sur le composant natif d'Apple `UITabBarController` / `UITabBar`. 
Chaque item de tab bar natif (`UITabBarItem`) est conçu pour accueillir une **icône au-dessus** et un **libellé en dessous**. Lorsqu'aucun icône n'est fournie, le moteur UIKit d'Apple réserve tout de même l'emplacement supérieur de l'icône, ce qui plaque le libellé texte tout en bas de la capsule.

### Solution validée avec Claude Design (DESIGN.md §5.4)
Fournir les icônes dédiées créées par Claude Design pour chaque onglet :
1. **Aujourd'hui** :
   - Inactif (non sélectionné) : `today.svg` (contour fin, cercle + point décentré = logo Prise).
   - Actif (sélectionné) : `today-selected.svg` (disque plein, point évidé).
2. **Atelier** :
   - Inactif (non sélectionné) : `atelier.svg` (contour fin, 4 cercles = les stations).
   - Actif (sélectionné) : `atelier-selected.svg` (4 disques pleins).
3. **Convention iOS respectée** : Contour → Plein à la sélection.
4. **Couleur & Teinte** :
   - Sélectionné : `tintColor = voice.magenta` (`#F0509A`).
   - Inactif : Gris système automatique (`rgba(243,242,248,0.56)` / `t.ink2`).

---

## 2. User Scenarios & Acceptance Criteria

### User Story 1 - Affichage des icônes et centrage parfait de la barre d'onglets (P1)

En tant qu'utilisateur ouvrant l'application sur Aujourd'hui ou Atelier,
Je veux voir l'icône correspondante au-dessus de chaque libellé dans la barre d'onglets native,
Afin que la pastille de sélection Liquid Glass soit harmonieusement remplie et le texte parfaitement positionné.

#### Acceptance Scenarios
1. **Given** l'écran Aujourd'hui actif, **When** la barre d'onglets s'affiche, **Then** l'onglet « Aujourd'hui » affiche l'icône pleine `today-selected` en magenta (`#F0509A`) et son libellé ; l'onglet « Atelier » affiche l'icône contour `atelier` en gris inactif.
2. **Given** le passage à l'onglet Atelier, **When** l'utilisateur touche « Atelier », **Then** l'onglet « Atelier » bascule sur l'icône pleine `atelier-selected` en magenta, tandis qu'« Aujourd'hui » repasse en contour `today` inactif.
3. **Given** la disposition globale, **When** on examine la pastille de sélection, **Then** le contenu (icône + libellé) remplit la pastille de façon équilibrée sans affaissement vers le bas.

---

## 3. Exigences Techniques & Non-Régression

1. **Intégration NativeTabs (`react-native-bottom-tabs`)** :
   - Utiliser la fonction `tabBarIcon: ({ focused }) => NativeBottomTabIcon` supportée nativement par `NativeTabs.Screen` dans `AppTabs.tsx`.
   - Fournir les images au format template pour que le système iOS gère automatiquement le tinting magenta/inactif.
2. **Fallback Dock 003 (`FloatingDock`)** :
   - Conserver le fallback pour les environnements hors iOS 26+ ou sans verre natif.
3. **Qualité de code** :
   - `npx tsc --noEmit` : 0 erreur.
   - `npm test` : 100% de tests passants (mettre à jour les tests de `AppTabs` et `FloatingDock`).
