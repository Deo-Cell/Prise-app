# Quickstart — validation 004

## Prérequis
1. `npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens` (fait).
2. Development build : `npx expo run:ios` (modules natifs `react-native-screens` ; Expo Go non garanti pour les onglets natifs).
3. iPhone/simulateur **iOS 26** pour la barre système ; un appareil iOS < 26 pour le Dock 003.

## Gates
```bash
npx tsc --noEmit   # exit 0
npm test           # 100 %
```
Suites ajoutées : `focusGate`, `sheetCommand`, `rootScreens`, `appTabs` (natif vs Dock), `codeBoxes` (focus unique) ; `rootRouter` adapté à la navigation.

## Scénarios manuels

| # | Étapes | Attendu |
|---|---|---|
| 1 | Seuil → « Utiliser un e-mail » ×10 (fermer/rouvrir) | Clavier prêt dès la pose, 1re frappe conservée, 10/10 |
| 2 | Console Xcode pendant 1 | Aucun « RemoteTextInput … timeout » / « perform input operation requires a valid sessionID » |
| 3 | « Recevoir le code » | Clavier e-mail → numérique sans fermeture ; feuille ajustée au contenu |
| 4 | Suggestion iOS du code / coller | 6 cases remplies |
| 5 | Glisser la feuille vers le bas | Clavier fermé avec elle ; Seuil revient à « Bonjour » |
| 6 | iOS 26 : barre d'onglets | Capsule Liquid Glass système, libellés seuls, lentille glissable, comparée à Musique |
| 7 | iOS < 26 | Dock 003 identique (capsule, lentille) |
| 8 | Démarrer la prise / Terminer | Plein écran, barre absente, même onglet au retour ; pas de fermeture par glissé |
| 9 | Sceau → Profil | Feuille système avec poignée, fermeture par glissé, Sceau mis à jour |
| 10 | Se déconnecter | Seuil ; aucun glissé de retour vers les onglets |
| 11 | Onglets : glissé depuis le bord gauche | Aucun effet |
| 12 | VoiceOver sur la barre | « Aujourd'hui, onglet, 1 sur 2, sélectionné » |
| 13 | Basculer Mode sombre (Centre de contrôle) | Barre, feuilles et écrans suivent < 1 s |
| 14 | Réduire la transparence / les animations | Surfaces opaques ; transitions en fondu |

## Écarts d'implémentation consignés

| Sujet | Prévu | Réalisé | Raison |
|---|---|---|---|
| Actions de session | `useNavigation` hors écran | `useNavigationContainerRef` pour `startPrise` | `useNavigation` exige un écran ; la référence du conteneur est l'API prévue hors écran |
| Choix barre système / Dock | `useGlassMode() === 'native'` | `nativeGlassAvailable()` (lu une fois) | « Réduire la transparence » ne doit pas remonter un autre navigateur ; la barre système gère elle-même l'opacité |
| Filet de `useSheetSettled` | `durations.sheet` | `2 × durations.sheet` (1 s) | ne jamais devancer `transitionEnd` sur appareil lent |
| Fond du thème de navigation | transparent | `bg` | évite un flash de la fenêtre pendant les fondus ; les écrans gardent `contentStyle` transparent |
| `Sheet` maison | supprimé | conservé pour `DesignPreview` seulement | outil de développement ; plus utilisé par l'app |
| Échec du verrou Face ID | — | `signedIn=false` ⇒ Seuil, session locale conservée | identique à 002 (le Seuil réécrit la session) |
