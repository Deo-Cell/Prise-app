# Quickstart — validation 002 Aujourd'hui, Dock et Profil

## Prérequis

- Fonctionnalité 001 en place ; `npx expo install react-native-gesture-handler` (~3.3.0).
- Une session : passer le Seuil une fois (e-mail + code `482916`).

## Gates automatiques

```bash
npx tsc --noEmit   # exit 0
npm test           # tout vert
```

Suites attendues : cycles des molettes et progression (R4), `topicOfDay` (changement de jour, ↻, boucle), formats des dalles et `weekDots` (R9), `sealProgress`, `localPractice` (défauts 120 / 3, valeurs invalides, initialisation démo unique), routage étendu (`gate`, `app`, `prise`, déconnexion — [data-model.md](./data-model.md)), budget ≤ 12 mots d'Aujourd'hui ([contracts/ui.md](./contracts/ui.md)), audit des littéraux de couleur (001).

## Lancement

```bash
npx expo start --ios          # Expo Go
npx expo run:ios --device     # Face ID réel (verrou à l'ouverture)
```

## Scénarios manuels

| # | Étapes | Attendu |
|---|---|---|
| 1 | Premier lancement après Seuil | Aujourd'hui : molettes `2:00` et `3`, Sceau ouvert à 72 %, Dock « Aujourd'hui » actif |
| 2 | Toucher ↻ ×5 | 5 sujets puis retour au premier, effleurement à chaque fois |
| 3 | Toucher Durée ×3, Niveau ×3 | `3:00 → 1:00 → 2:00` ; `4 → 5 → 1` ; aiguille avec léger rebond, cran haptique |
| 4 | Tuer et relancer | Réglages conservés |
| 5 | Toucher « Atelier » puis « Aujourd'hui » | Indicateur glisse avec dépassement ; re-toucher l'actif = rien |
| 6 | Toucher l'Onde | Impact, écran prise temporaire avec le sujet, Dock masqué en fondu ; « Terminer » ramène sur l'onglet |
| 7 | Toucher le Sceau | Feuille Profil : Alex, `14 j · 4 h 18 · −62 %`, 6 pastilles pleines + aujourd'hui en contour |
| 8 | Glisser la feuille vers le bas / toucher le voile | Fermeture |
| 9 | Thème | Bascule immédiate Sombre ↔ Clair, conservée au relancement |
| 10 | Face ID ON (device), relancer | Face ID demandé après le Splash ; annuler ⇒ Seuil |
| 11 | Se déconnecter | Seuil sans Dock ; relance ⇒ Seuil |
| 12 | iPhone SE (667 pt) | Rien de tronqué, Onde dans les 40 % bas |
| 13 | Réduire les animations | Pas de dépassement (indicateur, aiguilles, interrupteurs) |
| 14 | Comparer au prototype (écran `sujet`, dock, `profil`) | Conformité deux thèmes (SC-006) |

## Écarts d'implémentation consignés

| Sujet | Prévu | Réalisé | Raison |
|---|---|---|---|
| Mock gesture-handler (T002) | mock manuel | `react-native-gesture-handler/jestSetup` officiel | couvre l'API v3 (`usePanGesture`, `GestureDetector`) |
| Position du Dock | `insets.bottom + 26` | `bottom: 26` depuis le bord de l'écran | DESIGN.md §5.4 : 26 pt suffit à passer au-dessus de l'indicateur d'accueil, conforme au prototype |
| Glissé de fermeture (T032) | geste sur toute la feuille | geste sur la zone de la poignée | le contenu de la feuille défile ; un geste global entrerait en conflit avec le défilement |
| Touchers pendant l'animation de feuille | ignorés | non bloqués | l'animation « souffle » dure ~0,5 s ; à revoir si un double toucher pose problème sur device |
| Interrupteur Face ID | toujours visible | visible mais désactivé (opacité .4) si biométrie indisponible, y compris dans Expo Go | Expo Go iOS ne prend pas en charge Face ID |
| Dock pendant la feuille Profil | non précisé | masqué en fondu tant que la feuille est ouverte | la feuille couvre la zone du Dock |
