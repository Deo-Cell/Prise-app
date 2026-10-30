# Research — 004 navigation native et saisie

## R1 — Bibliothèque de navigation

- **Decision** : React Navigation 7 — `@react-navigation/native` 7.5, `@react-navigation/native-stack` 7.21 (sur `react-native-screens` 4.30 : `UINavigationController`, feuilles `UISheetPresentationController`), `@react-navigation/bottom-tabs` 7.21. Installés via `npx expo install` (versions alignées SDK 58).
- **Rationale** : demandé par l'utilisateur ; la pile native et les feuilles natives reçoivent le Liquid Glass d'iOS 26 sans dessin.
- **Alternatives** : expo-router (`NativeTabs`) — routage par fichiers, refonte de l'arborescence non demandée ; `react-native-bottom-tabs` (Callstack) — dépendance tierce redondante avec l'API officielle `unstable`.

## R2 — Barre d'onglets système (US2)

- **Decision** : `createNativeBottomTabNavigator` de `@react-navigation/bottom-tabs/unstable` (adossé à `Tabs` de react-native-screens = `UITabBarController`) quand `useGlassMode() === 'native'` (iOS 26+). Libellé seul (`tabBarLabel`, aucun `tabBarIcon`, Q3 : B), `tabBarLabelStyle` Outfit médium, `tabBarActiveTintColor: ink`, `tabBarMinimizeBehavior: 'none'`, `tabBarControllerMode: 'tabBar'`.
- **Repli (Q1 : B)** : `createBottomTabNavigator` (JS) avec `tabBar` personnalisé = `FloatingDock` 003 (capsule, lentille glissable, recette/opaque). Les deux navigateurs partagent les mêmes routes (`Today`, `Atelier`) et le même rendu d'écran.
- **Rationale** : la lentille glissable demandée en 003 (Q1 : C) est fournie par le système sur iOS 26 ; le Dock maison ne reste que là où le système ne l'offre pas.
- **Risque** : API marquée `unstable` ; item sans image — à vérifier sur iOS 26 (quickstart scénario 6). Testée sous Jest : rendu OK.
- **Haptique** : `screenListeners.tabPress` → `haptic.tap()` si l'onglet n'est pas déjà actif (le Dock 003 l'émet déjà dans `select`).

## R3 — Aiguillage racine (US3)

- **Decision** : `RootRouter` conserve la lecture initiale (session, profil, préférences, biométrie) puis rend un `NavigationContainer` + pile native dont les écrans sont **conditionnels** (modèle « auth flow » de React Navigation) : `Splash` → `Gate` (verrou) → `Seuil` (déconnecté) | `Tabs` + `Prise` + `Profile` (connecté). Changer de groupe remplace la pile : aucun geste de retour vers un écran interdit (FR-016). `animation: 'fade'` (équivalent `Enter`), `gestureEnabled: false` sur les écrans racine.
- **Prise** : `presentation: 'fullScreenModal'`, `gestureEnabled: false`, paramètres `PriseParams` (sérialisables) ; recouvre la barre d'onglets (FR-011, constitution IV).
- **Profil** : `presentation: 'formSheet'`, `sheetAllowedDetents: [1]`, `sheetGrabberVisible: true`, `sheetCornerRadius: radius.sheet` (44) ; contenu inchangé ; le Sceau se rafraîchit au `focus` de l'onglet Aujourd'hui (`useFocusEffect`) — la fermeture d'une feuille redonne le focus à l'écran sous-jacent.
- **Déconnexion** : contexte `SessionActions` (`signOut`, `startPrise`) fourni par `RootRouter` ; `signedIn=false` retire le groupe connecté (feuille comprise).
- **Alternatives** : `navigation.reset` impératif — rejeté (états intermédiaires, retours possibles pendant l'animation).

## R4 — Feuilles du Seuil natives (Q2 : A)

- **Decision** : `Seuil` est un navigateur imbriqué (`SeuilFlow`) : la machine d'états du Seuil est remontée dans un contrôleur (`useSeuilController`) partagé par contexte entre `SeuilHome` (écran) et `SeuilSheet` (`formSheet`, `sheetAllowedDetents: 'fitToContents'`). Une seule feuille porte les étapes e-mail **puis** code : le clavier n'est jamais démonté entre les deux (FR-002).
- **Synchronisation** machine ↔ navigation (fonction pure `sheetCommand(step, open)`) : étape `email|code` et feuille fermée ⇒ `navigate('SeuilSheet')` ; autre étape et feuille ouverte ⇒ `goBack()` ; fermeture native (glissé, toucher hors feuille) ⇒ `SCRIM` au démontage si l'étape est encore `email|code`.
- **Surface** : `contentStyle` transparent en mode `native` (Liquid Glass système), `SheetSurface` = `Glass level="thick"` en `recipe`, aplat `sheet` en `opaque`.

## R5 — Cause et correction du « RemoteTextInput timeout » (US1)

- **Constat** : `TextInput` e-mail en `autoFocus` monté dans une feuille encore hors écran (translateY 110 %) et en mouvement ; `CodeBoxes` cumule `autoFocus` + `focus()` différé de 500 ms + `focus()` au toucher ; le démontage du champ e-mail referme le clavier puis le champ code le rouvre. iOS ouvre alors des sessions `RemoteTextInput` concurrentes sur une vue sans fenêtre stable → dépassement de délai, clavier absent ou frappes perdues.
- **Decision** :
  1. Aucun `autoFocus`. Un seul `focus()` par apparition, après la pose de la feuille : événement `transitionEnd` (`closing: false`) de la pile native, avec filet de sécurité `durations.sheet` si l'événement n'arrive pas (Jest, Android).
  2. Porte de focus pure (`focusGate`) : focus seulement si prêt, pas déjà demandé pour cette apparition, et champ non focalisé (FR-001, FR-003, FR-005).
  3. Passage e-mail → code dans la même feuille : le champ code se focalise dans le même cycle que le démontage du champ e-mail ⇒ iOS bascule le type de clavier sans le fermer.
  4. `transitionStart` (`closing: true`) et `beforeRemove` ⇒ `Keyboard.dismiss()` (FR-004).
  5. Retour au premier plan : iOS restaure le premier répondeur ; l'app ne refocalise pas (au plus une fois, FR-005).
  6. `CodeBoxes` : le `TextInput` couvrant (D1) reçoit déjà tous les touchers ; le `Pressable` parent et son `focus()` sont retirés.
- **Alternatives** : augmenter le délai de focus — rejeté (fragile, dépend de l'appareil) ; `KeyboardAvoidingView` conservé — inutile dans une feuille native, retiré du chemin Seuil.

## R6 — Tests

- **Decision** : Jest + RNTL ; `transformIgnorePatterns` étendu à `@react-navigation/.*` et `react-native-screens` (vérifié : pile, feuille et onglets natifs rendent sous Jest). Le mock `expo-glass-effect` (indisponible) fait passer les tests par le Dock 003 ; un test dédié force le mode natif pour la barre système.
- Logique pure testée : `focusGate`, `sheetCommand`, `rootScreens(state)` (groupes d'écrans autorisés).
