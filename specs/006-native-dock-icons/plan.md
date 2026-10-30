# Implementation Plan: 006 — Icônes de la barre d'onglets native (Dock iOS)

## Architecture & Dépendances
- Module : `src/navigation/AppTabs.tsx`
- Options : `NativeTabs.Screen` utilise `options={{ tabBarIcon: ({ focused }) => ... }}`
- Assets : SVG custom dans `design-reference/icons/` (`today.svg`, `today-selected.svg`, `atelier.svg`, `atelier-selected.svg`)
- Palette : Jeton `t.magenta` (`#F0509A`) en `tabBarActiveTintColor`

## Approche Technique
1. **Assets d'icônes** :
   - Exporter ou intégrer les SVG de `design-reference/icons/` dans `assets/icons/` (ou composant d'icône avec template tinting).
   - `NativeTabs` dans `@react-navigation/bottom-tabs/unstable` accepte `tabBarIcon` avec le format :
     ```tsx
     tabBarIcon: ({ focused }) => ({
       type: 'image',
       source: focused ? require('../../assets/icons/today-selected.png') : require('../../assets/icons/today.png'),
       tinted: true,
     })
     ```
     ou via les SVG avec `react-native-svg` si configuré pour les icônes de tabBar.
2. **Configuration AppTabs.tsx** :
   - Assigner `tabBarIcon` pour « Today » et « Atelier ».
   - S'assurer que `tabBarActiveTintColor` est bien `t.magenta` (`#F0509A`).
   - S'assurer que `tabBarInactiveTintColor` est bien `t.ink2`.
3. **Tests unitaires** :
   - Mettre à jour `__tests__/appTabs.test.tsx` pour valider la présence et la configuration des icônes sur chaque onglet natif.

## Risques & Précautions
- **Teinte monochrome** : La tab bar native n'applique qu'une seule couleur (`tintColor`) à l'icône active (comme documenté par Claude Design). L'icône active entière passe en magenta, ce qui est parfait et conforme aux standards iOS.
