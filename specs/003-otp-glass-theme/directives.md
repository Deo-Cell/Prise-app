# Directives techniques imposées — 003

Fournies par l'utilisateur le 2026-10-29. Elles s'imposent à `/speckit-plan` et `/speckit-implement`.

| # | Sujet | Directive | Exigences liées |
|---|---|---|---|
| D1 | OTP / `CodeBoxes` | Remplacer le `TextInput` caché de 1 × 1 px par un `TextInput` couvrant les 6 cases (`StyleSheet.absoluteFill`), transparent (`opacity: 0.01`, texte et curseur invisibles), posé **au-dessus** des cases : tout toucher sur une case ouvre instantanément le clavier numérique iOS. | FR-003 |
| D2 | Liquid Glass | Suivre la doc officielle Expo (<https://docs.expo.dev/versions/latest/sdk/glass-effect/>) ; installer `expo-glass-effect` (`npx expo install`, version SDK 58 : ~58.0.5) et utiliser les composants natifs `GlassView` / `GlassContainer` sur iOS. | FR-014 à FR-018 |
| D3 | Thème en temps réel | Utiliser `Appearance.addChangeListener` dans `ThemeProvider` pour appliquer immédiatement tout changement d'apparence d'iOS. | FR-010, FR-011 |

## Notes pour le plan

- **D1** : la directive cite `StyleSheet.absoluteFillObject` ; ce nom n'existe plus dans les types de React Native 0.88 utilisés par le projet (erreur TS rencontrée en 001). Utiliser `StyleSheet.absoluteFill`, qui produit le même style.
- **D2** : vérifier dans la doc et dans `node_modules/expo-glass-effect` les noms exacts des exports (`GlassView`, `GlassContainer`, fonction de détection de disponibilité) avant d'écrire le code ; garder la recette 3 couches comme repli.
- **D3** : en complément du listener, relire `Appearance.getColorScheme()` au retour au premier plan (`AppState` → `active`) pour couvrir un changement survenu en arrière-plan (US2-AS2).
