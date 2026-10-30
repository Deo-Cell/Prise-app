# Quickstart — validation 001 Fondations, Splash et Seuil

## Prérequis

- Node ≥ 20, Xcode + simulateur iOS ; un iPhone Face ID pour la validation biométrique.
- Dépendances installées via `npx expo install` (versions SDK 58, voir [research.md](./research.md)).

## Gates automatiques (constitution III)

```bash
npx tsc --noEmit     # attendu : exit 0, aucune sortie
npm test             # attendu : toutes les suites vertes
```

Suites attendues : machine d'état du Seuil, `MockAuthService` (succès / code erroné / expiré / hors ligne / renvoi trop tôt), validation e-mail, amplitude micro + lissage, compteur ≤ 12 mots par étape ([contracts/screens.md](./contracts/screens.md)), audit « aucun littéral de style hors `src/theme` » ([contracts/design-system.md](./contracts/design-system.md)).

## Lancement

```bash
npx expo start --ios         # Expo Go : tout sauf Face ID (repli : e-mail en pilule primaire)
npx expo run:ios --device    # development build : Face ID réel
```

## Scénarios manuels

| # | Étapes | Attendu |
|---|---|---|
| 1 | Réglages iOS sombre → lancer | Fond `#06050C`, halos visibles ; Splash 2,7 s ; puis Seuil |
| 2 | Basculer en clair, revenir dans l'app | Fond `#FAFAFC`, sans redémarrage (US1-AS5) |
| 3 | Toucher pendant le Splash à 0,5 s | Seuil immédiat (SC-004) |
| 4 | Seuil : toucher l'Onde, parler | « J'écoute… », l'Onde réagit à la voix ; puis « Bonjour, Alex. » + succès haptique |
| 5 | Toucher l'Onde, rester muet 6 s | Retour à « Touchez, puis parlez » |
| 6 | Refuser le micro | Légende « Autoriser le micro » ; toucher → Réglages |
| 7 | Continuer avec Face ID (device) | Panneau verre, ✓ magenta, écran Home temporaire |
| 8 | Annuler Face ID | Retour à « Bonjour » + impact |
| 9 | Utiliser un e-mail → `a@b` | Pilule « Recevoir le code » inactive |
| 10 | E-mail valide → code `482916` | 6 cases magenta, succès, Home |
| 11 | Code `000000` | Cases tremblent et se vident, impact |
| 12 | Tuer et relancer l'app | Splash → Home directement (SC-008) |
| 13 | Réglages › Accessibilité › Réduire les animations | Pas de rotation d'anneau ni de rebond ; fondus conservés |
| 14 | Comparer avec `design-reference/prise-prototype.html` (390 × 844) | Conformité visuelle dans les deux thèmes (SC-006) |

Réinitialiser l'état : supprimer l'app du simulateur (efface le Secure Store).

## Écarts d'implémentation consignés

| Sujet | Prévu | Réalisé | Raison |
|---|---|---|---|
| `babel.config.js` (T004) | plugin worklets explicite | pas de fichier | `babel-preset-expo` (SDK 58) injecte déjà `react-native-worklets/plugin` ; un second ajout l'appliquerait deux fois |
| `tsconfig.json` | — | `"types": ["jest", "node"]` | TypeScript 6 ne charge plus `@types/*` automatiquement |
| Jest | mocks Reanimated | + `resolver: react-native-reanimated/jest/resolver` et mock `react-native-worklets/src/mock` | Reanimated 4 charge le module natif worklets sinon |
| Micro (R6) | suppression du fichier d'enregistrement | arrêt seul | `expo-file-system` non installé ; fichier en cache temporaire, jamais lu |
| « prise » du Splash | flou 6 px → net | opacité + translateY 10 → 0 | pas de flou de texte natif performant en RN |
| Ombre verre clair | 2 ombres (§2) | 1 ombre `0 12 30 rgba(40,20,80,.09)` | RN iOS n'accepte qu'une ombre par vue |
| Polices | `@expo-google-fonts/outfit` | imports par graisse (`/300Light` …) | n'embarque que 3 graisses au lieu de 9 |
