---

description: "Task list — 001 Fondations du design system, Splash et Seuil"
---

# Tasks: Fondations du design system, Splash et Seuil

**Input**: Design documents from `specs/001-design-foundations-seuil/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Inclus — la constitution (principe III) impose des tests unitaires et `npx tsc --noEmit` exit 0 avant toute tâche « Done ». Les tests de chaque story sont écrits en premier et doivent échouer avant l'implémentation.

**Organization**: Tâches groupées par user story ; chaque story est testable indépendamment.

**Sources visuelles** : toute valeur de style vient de `src/theme/theme.ts` (DESIGN.md §1.4, §3, §4) ; le rendu de référence est `design-reference/prise-prototype.html` (écrans `splash`, `seuil`). Textes exacts : [contracts/screens.md](./contracts/screens.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

## Path Conventions

Projet Expo unique : `src/` et `__tests__/` à la racine (voir plan.md › Project Structure).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Dépendances, configuration Expo, outillage de test

- [X] T001 Installer les dépendances runtime avec `npx expo install @shopify/react-native-skia expo-audio expo-local-authentication expo-secure-store expo-splash-screen react-native-svg` (versions SDK 58 : skia 2.14.0, svg 15.16.0, expo-audio ~58.0.10, local-auth ~58.0.2, secure-store ~58.0.2) — met à jour `package.json`
- [X] T002 Installer les dépendances de test avec `npx expo install -- --save-dev jest-expo jest @testing-library/react-native @types/jest` et ajouter le script `"test": "jest"` dans `package.json`
- [X] T003 [P] Mettre à jour `app.json` : `userInterfaceStyle: "automatic"` (au lieu de `"light"`) ; plugins `expo-font`, `expo-secure-store`, `["expo-local-authentication", { "faceIDPermission": "Prise utilise Face ID pour vous reconnaître." }]`, `["expo-audio", { "microphonePermission": "Prise écoute votre voix pour l'Onde." }]`, `["expo-splash-screen", { "backgroundColor": "#06050C", "dark": { "backgroundColor": "#06050C" } }]`
- [X] T004 [P] Créer `babel.config.js` : preset `babel-preset-expo`, plugin `react-native-worklets/plugin` en dernier
- [X] T005 [P] Créer `jest.config.js` (preset `jest-expo`, `setupFiles: ['<rootDir>/jest.setup.ts']`, `transformIgnorePatterns` incluant `@shopify/react-native-skia|expo-.*|@expo-google-fonts/.*|react-native-reanimated|react-native-worklets`) et `jest.setup.ts` (mocks : `react-native-reanimated/mock`, `@shopify/react-native-skia` via `jest.mock` minimal, `expo-haptics`, `expo-blur`, `expo-linear-gradient`, `expo-secure-store` en Map mémoire, `expo-local-authentication`, `expo-audio`)
- [X] T006 Créer l'arborescence vide `src/theme/`, `src/ui/`, `src/services/`, `src/features/seuil/`, `src/screens/`, `src/navigation/`, `__tests__/` ; vérifier `npx tsc --noEmit` exit 0 et `npm test -- --passWithNoTests` vert

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tokens, thème, persistance, haptique, fond et logo — requis par les 3 stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T007 Créer `src/theme/theme.ts` selon [contracts/design-system.md](./contracts/design-system.md) : objets `dark` et `light` avec les valeurs **exactes** de DESIGN.md §1.4 (bg, ink, ink2, ink3, border, track, pillBg, pillInk, tabOn, sheet, input, violet, magenta, glass{from,mid,to}, specular{top,side,bottom}, blurTint) ; `glow` dark `{ ambient: 'rgba(152,58,206,0.32)' /* oklch(0.55 0.22 310) #983ACE */, blob: 'rgba(201,57,179,0.22)' /* #C939B3 */, splash: 'rgba(183,68,207,0.45)' /* #B744CF */ }`, light `{ ambient: 'rgba(204,112,242,0.22)', blob: 'rgba(224,104,216,0.16)', splash: 'rgba(183,68,207,0.45)' }` ; `shadow` dark `{ shadowColor:'#000', shadowOpacity:.35, shadowRadius:15, shadowOffset:{width:0,height:12} }`, light `{ shadowColor:'rgb(40,20,80)', shadowOpacity:.09, shadowRadius:15, shadowOffset:{width:0,height:12} }` ; `scrim: 'rgba(0,0,0,0.30)'` ; `space`, `radius` (DESIGN.md §1.4) ; `type` (§3 : displayScore 112/300 lh .9 ls −6 %, displayTimer 68/300, titleL 40/500 lh 1.05 ls −3.5 %, titleM 36/500 lh 1.1 ls −3 %, titleS 24/500 ls −2 %, body 17/400 lh 1.35, bodyS 15/400, caption 13/400) avec `fontFamily` Outfit_300Light / Outfit_400Regular / Outfit_500Medium et letterSpacing en points (taille × %) ; `motion` (geste, souffle, breath, ease, durations `{ fade: 300, sheet: 500, splash: 2700, splashOutAt: 2200, letter: 50, welcomeHold: 2700 }`)
- [X] T008 [P] Écrire `__tests__/theme.test.ts` : `dark` et `light` ont les mêmes clés ; valeurs bg/ink/violet/magenta égales à DESIGN.md ; `space.xl === 22` ; `radius.sheet === 44`
- [X] T009 [P] Créer `src/services/store.ts` selon [contracts/services.md](./contracts/services.md) : interface `Store` + `secureStore` sur `expo-secure-store`, clés `prise.session`, `prise.profile`, `prise.theme` ; types `Session { method: 'biometric'|'email'; email?: string; token: string; createdAt: string }` (« `email` requis si `method = 'email'` »), `LocalProfile { firstName: string; createdAt: string }` (« 1–40 caractères, trim »), `ThemeMode = 'system'|'dark'|'light'` (« Défaut `'system'` ») ; JSON parse protégé (valeur corrompue ⇒ null)
- [X] T010 [P] Créer `src/ui/haptics.ts` : `haptic.tap()` → `selectionAsync`, `notch()` → `impactAsync(Light)`, `impact()` → `impactAsync(Rigid)`, `success()` → `notificationAsync(Success)` ; erreurs avalées (simulateur)
- [X] T011 Créer `src/theme/ThemeProvider.tsx` : contexte lisant `ThemeMode` depuis `Store` au montage, `useColorScheme()` sinon ; `useTheme()` retourne palette + `scheme`, `space`, `radius`, `type`, `motion` ; `useThemePreference()` → `{ mode, setMode }` persistant (dépend de T007, T009)
- [X] T012 [P] Créer `src/ui/Ambient.tsx` : `View` plein écran `bg` + Canvas Skia absolu `pointerEvents="none"` avec `RadialGradient` `glow.ambient` centré en bas (rayon ≈ 0,9 × largeur, fondu à 62 %) et `glow.blob` haut-droite (rayon ≈ 0,6 × largeur) ; enfants par-dessus (FR-005)
- [X] T013 [P] Créer `src/ui/Logo.tsx` : `react-native-svg` viewBox 24 — cercle r 10 stroke `ink` 1.6, cercle cx 14 cy 13.5 r 4.5 fill `magenta` ; prop `size` (défaut 26), `withWord` affiche « prise » `titleS` (24/500, −2 %) gap 9
- [X] T014 Mettre à jour `App.tsx` : `SplashScreen.preventAutoHideAsync()`, `useFonts({ Outfit_300Light, Outfit_400Regular, Outfit_500Medium })`, `hideAsync()` une fois chargé ; envelopper dans `SafeAreaProvider` + `ThemeProvider` ; `StatusBar` `style` selon `scheme` ; contenu temporaire `<Ambient><Logo withWord /></Ambient>` (sera remplacé par `RootRouter` en T045)
- [X] T015 Créer `__tests__/styleLiterals.test.ts` : parcourt `src/**/*.tsx?` hors `src/theme/` et échoue sur tout littéral `#[0-9a-fA-F]{3,8}`, `rgb(`, `rgba(`, `oklch(` (SC-001, FR-003) ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: l'app démarre avec Outfit, fond + halos et logo, dans les deux thèmes.

---

## Phase 3: User Story 1 - Une identité visuelle unique et cohérente (Priority: P1) 🎯 MVP

**Goal**: Surfaces de verre, boutons, feuille, voile et Onde réutilisables, conformes au prototype dans les deux thèmes.

**Independent Test**: Lancer avec `EXPO_PUBLIC_DESIGN_PREVIEW=1 npx expo start --ios` → l'écran `DesignPreview` montre verre fin, verre épais, verre teinté, pilule, bouton texte, échelle typographique, feuille et Onde idle/live ; comparer au prototype en sombre puis en clair (US1-AS1 à AS5).

### Tests for User Story 1 ⚠️

- [X] T016 [P] [US1] Écrire `__tests__/glass.test.tsx` : `Glass` `level="thin"` rend `BlurView intensity=40` + `LinearGradient` `locations [0,.45,1]` ; `level="thick"` rend `intensity=70` + aplat `sheet` ; liseré haut avec `left/right = radius*0.6`, `height 1`, couleur `specular.top` ; `borderWidth = StyleSheet.hairlineWidth`, couleur `border`
- [X] T017 [P] [US1] Écrire `__tests__/micLevel.test.ts` pour `src/ui/ondeMath.ts` : `dbToLevel(-60)=0`, `dbToLevel(0)=1`, `dbToLevel(-30)=.5`, clamp hors bornes ; `smooth(amp, target)` = `amp + (target − amp) × 0.14` ; `target < 0.05` ⇒ 0 ; `breath(t)` dans [0,1] période ≈ 5 s (1.25 rad/s)

### Implementation for User Story 1

- [X] T018 [P] [US1] Créer `src/ui/Glass.tsx` selon contrat : conteneur `overflow:hidden`, `borderRadius` (défaut `radius.card`), bordure hairline `border`, `shadow` du thème (ombre sur un `View` parent non clippé) ; couches `BlurView` (`intensity` 40/70, `tint` `blurTint`) → `LinearGradient` `[glass.from, glass.mid, glass.to]` `locations [0,.45,1]` start `{0,0}` end `{.35,1}` (thin) ou aplat `sheet` (thick) → `tint` optionnelle (Skia `RadialGradient` depuis haut-gauche, alpha .30 dark / .16 light, fondu 60 %) → liseré haut 1 px `specular.top` inset `radius × .6` → enfants
- [X] T019 [P] [US1] Créer `src/ui/PillButton.tsx` (hauteur 60, rayon 30, `pillBg`/`pillInk`, `type.body` en 500, `disabled` ⇒ opacité .4 + pas d'haptique, `haptic.tap()` au press, scale .98 au press en `motion.geste`) et `src/ui/TextButton.tsx` (hauteur 48, `ink2`, `type.bodyS`, `hitSlop` pour ≥ 44 pt)
- [X] T020 [P] [US1] Créer `src/ui/Scrim.tsx` : `Pressable` plein écran `scrim`, fondu opacity 0→1 en `motion.durations.fade` ; prop `blur?: boolean` ajoute `BlurView intensity 10` (≈ blur 6 du proto)
- [X] T021 [US1] Créer `src/ui/Sheet.tsx` : `Scrim` (tap ⇒ `onDismiss`) + `Glass level="thick" radius={radius.sheet}` positionné `left/right/bottom: 8`, padding 28/22/22, gap 16 ; entrée `translateY` 110 % → 0 en `withSpring(motion.souffle)` ; sortie inverse puis démontage ; `KeyboardAvoidingView` iOS `padding` (dépend de T018, T020)
- [X] T022 [P] [US1] Créer `src/ui/ondeMath.ts` : fonctions worklet pures `dbToLevel(db) = clamp((db + 60) / 60, 0, 1)`, `smooth(amp, target)`, `breath(tSec) = (sin(1.25·t) + 1) / 2` — rendre T017 vert
- [X] T023 [US1] Créer `src/ui/Onde.tsx` selon DESIGN.md §5.1 et [contracts/design-system.md](./contracts/design-system.md) : Canvas Skia `1.3 × size` ; `useFrameCallback` met à jour `t`, `amp` (via `smooth` sur `level` si `mode='live'`, cible 0 en `idle`), `br` ; couches Halo 1.25 s (radial violet→magenta 55 % dark / 35 % light → 0 à 66 %, `Blur 14`, opacity `.5 + amp·.5 + br·.12`, scale `1 + amp·.35 + br·.05`), Anneau A 1.00 s épaisseur 4 % (sweep violet→magenta→violet, opacity .7, rotate +14°/s, scale `1 + br·.02 + amp·.10`), Anneau B 0.86 s épaisseur 15 % (sweep magenta→violet→magenta, glow 10 dark, rotate −22°/s − amp·30°, scale `1 + br·.025 + amp·.20`), Anneau C 0.67 s épaisseur 5 % (rotate +34°/s, scale `1 + br·.012 + amp·.07`), Cœur 0.56 s (dark radial blanc 6 % → `bg` à .6 ; light blanc 70 % + ombre ; scale `1 − amp·.06`) ; `useReducedMotion()` ⇒ rotations à 0 ; `Pressable` enveloppant avec `accessibilityRole="button"` et `accessibilityLabel` (dépend de T022)
- [X] T024 [US1] Créer `src/screens/DesignPreview.tsx` : `Ambient` + `ScrollView` montrant Glass thin / thick / tint `violet`, `PillButton`, `TextButton`, échantillons `type.*`, bouton ouvrant une `Sheet`, `Onde` 150 idle et live (niveau sinusoïdal simulé), interrupteur Sombre/Clair via `useThemePreference` ; aucun texte hors tokens de style (contenu de démonstration, hors règle des 12 mots car écran dev)
- [X] T025 [US1] Brancher `DesignPreview` dans `App.tsx` quand `process.env.EXPO_PUBLIC_DESIGN_PREVIEW === '1'` ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: US1 complète — le design system est visible et validable seul.

---

## Phase 4: User Story 2 - Le Seuil (Priority: P1)

**Goal**: Parcours bienvenue → prénom à la voix (simulé, micro réel) → Face ID réel ou e-mail + OTP simulé → Home, avec persistance session/profil.

**Independent Test**: Sans session, lancer l'app (ou monter `SeuilScreen` directement) et parcourir les deux voies jusqu'à `HomePlaceholder` ; scénarios 4 à 11 de [quickstart.md](./quickstart.md).

**Depends on**: US1 (Glass, Sheet, Scrim, PillButton, TextButton, Onde).

### Tests for User Story 2 ⚠️

- [X] T026 [P] [US2] Écrire `__tests__/seuilMachine.test.ts` couvrant chaque transition de [data-model.md](./data-model.md) › SeuilStep : `welcome→ask` (timer et tap), `ask→listening`, `ask→ask[micDenied]`, `listening→hello` (nom), `listening→ask` (no-speech, background), `hello→biometric→biometricOk→done`, `biometric→hello` (failed/cancelled), `hello→email`, `email→hello` (scrim), `email→code`, `email[unavailable]` (offline), `code→done`, `code` wrong-code (shake, cases vidées), `code[expired]`, `code→hello` (scrim) ; `hello[noBiometric]` quand biométrie indisponible
- [X] T027 [P] [US2] Écrire `__tests__/mockAuth.test.ts` (horloge injectée, latence 0) : `sendCode` invalide ⇒ `invalid-email` ; valide ⇒ `ok, resendAfterMs 30000` ; second envoi < 30 s ⇒ `too-soon` ; `verifyCode('482916')` ⇒ session `method:'email'`, `token` préfixé `mock-` ; `'000000'` ⇒ `wrong-code` ; après 600 000 ms ⇒ `expired` ; `forceOffline` ⇒ `offline` pour les deux méthodes
- [X] T028 [P] [US2] Écrire `__tests__/email.test.ts` : `isValidEmail` selon `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` — `a@b` faux, `a@b.c` faux, `nom@exemple.fr` vrai, espaces trimés
- [X] T029 [P] [US2] Écrire `__tests__/mockNameRecognizer.test.ts` (timers Jest, niveau simulé) : parole ≥ 400 ms puis silence ≥ 700 ms ⇒ `{ kind:'name', firstName:'Alex' }` ; parole continue ⇒ résolu à 2,6 s ; 6 s sans parole ⇒ `no-speech` ; abort ⇒ `cancelled`
- [X] T030 [P] [US2] Écrire `__tests__/wordBudget.test.ts` : importe `SEUIL_COPY` de `src/features/seuil/copy.ts`, compte les mots visibles par étape (logo « prise » inclus, mots séparés par espaces/insécables, ponctuation ignorée) et vérifie ≤ 12 pour chaque ligne du tableau de [contracts/screens.md](./contracts/screens.md) avec un prénom de 14 caractères

### Implementation for User Story 2

- [X] T031 [P] [US2] Créer `src/features/seuil/copy.ts` : `SEUIL_COPY` avec textes exacts — `welcome: 'Bienvenue sur Prise'`, `ask: 'Quel est votre prénom ?'`, `askCaption: 'Touchez, puis parlez'`, `micDenied: 'Autoriser le micro'`, `listening: 'J’écoute…'`, `hello: (n) => \`Bonjour, ${n}.\``, `faceId: 'Continuer avec Face ID'`, `useEmail: 'Utiliser un e-mail'`, `faceLabel: 'Face ID'`, `emailTitle: 'Votre e-mail'`, `emailPlaceholder: 'nom@exemple.fr'`, `sendCode: 'Recevoir le code'`, `codeTitle: 'Code envoyé'`, `resend: 'Renvoyer'`, `ondeA11y: 'Dire mon prénom'` ; plus `visibleWords(step, firstName)` utilisé par T030
- [X] T032 [P] [US2] Créer `src/features/seuil/email.ts` : `isValidEmail(s)` (trim + regex ci-dessus) — rendre T028 vert
- [X] T033 [P] [US2] Créer `src/services/auth.ts` : types `SendResult`, `VerifyResult`, interface `AuthService`, classe `MockAuthService({ now, latencyMs = 600, forceOffline })` — code `482916`, `expiresAt = sentAt + 600 000`, renvoi si `now − sentAt ≥ 30 000`, session `{ method:'email', email, token: 'mock-' + random, createdAt }` — rendre T027 vert
- [X] T034 [P] [US2] Créer `src/services/biometric.ts` : interface `BiometricAuth` + implémentation `expo-local-authentication` — `isAvailable = hasHardwareAsync() && isEnrolledAsync()` ; `authenticate()` avec `disableDeviceFallback: true`, `promptMessage` omis ; map `success` / `user_cancel|system_cancel|app_cancel` ⇒ `cancelled` / autres ⇒ `failed`
- [X] T035 [P] [US2] Créer `src/services/mic.ts` : interface `MicLevel` + implémentation `expo-audio` (`requestRecordingPermissionsAsync`, `setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })`, recorder `isMeteringEnabled: true`, intervalle 33 ms, `level.value = dbToLevel(metering)`, `stop()` arrête et supprime le fichier, remet `level` à 0)
- [X] T036 [P] [US2] Créer `src/services/nameRecognizer.ts` : interface `NameRecognizer` + `MockNameRecognizer` (poll du `level` toutes les 50 ms : parole = `level > 0.05`, cumul ≥ 400 ms puis silence ≥ 700 ms ou 2,6 s depuis le début de parole ⇒ `'Alex'` ; 6 s sans parole ⇒ `no-speech` ; `signal.abort` ⇒ `cancelled`) — rendre T029 vert
- [X] T037 [US2] Créer `src/services/ServicesProvider.tsx` : contexte `{ store, auth, biometric, mic, nameRecognizer }` avec implémentations par défaut, surchargeable en props pour les tests ; hook `useServices()` (dépend de T033–T036, T009)
- [X] T038 [US2] Créer `src/features/seuil/seuilMachine.ts` : reducer pur `(state, event) ⇒ state` avec `step` (`welcome|ask|listening|hello|biometric|biometricOk|email|code`), drapeaux `micDenied`, `noBiometric`, `unavailable`, `expired`, `shakeKey`, `code` (string ≤ 6), `firstName` ; événements `TIMER_WELCOME, TAP, MIC_DENIED, NAME, NO_SPEECH, BACKGROUND, FACE_TAP, BIO_OK, BIO_FAIL, BIO_DONE, EMAIL_TAP, SCRIM, SEND_OK, SEND_OFFLINE, DIGIT, CODE_WRONG, CODE_EXPIRED, CODE_OK` ; état terminal `done` — rendre T026 vert
- [X] T039 [US2] Créer `src/screens/seuil/SeuilTitle.tsx` : zone titre (marge haut 84, minHeight 80, centrée) ; en `welcome` chaque lettre de `SEUIL_COPY.welcome` (espaces → ` `) entre avec délai `i × motion.durations.letter`, animation opacity 0→1 + translateY 10→0 sur .55 s easing `motion.ease.souffle` ; sinon le titre courant entre en fondu + translateY ; style `type.titleM`, `textAlign:'center'`, `numberOfLines={2}`
- [X] T040 [US2] Créer `src/screens/seuil/CodeBoxes.tsx` : 6 cases `flex:1`, hauteur 62, rayon 18, fond `input`, bordure 1 px `magenta` si remplie sinon transparente, chiffre 26/500 `tabular-nums` ; `TextInput` caché (`keyboardType="number-pad"`, `textContentType="oneTimeCode"`, `maxLength 6`, autofocus) ; `haptic.tap()` par chiffre ; prop `shakeKey` ⇒ secousse translateX ±6 sur 300 ms
- [X] T041 [US2] Créer `src/screens/seuil/BiometricPanel.tsx` : `Scrim blur` + `Glass level="thick"` 170 × 170 rayon 42 centré, gap 16 ; scan = carré 60 rayon 18 bordure 3 `ink` avec 2 points 6 px ; succès = « ✓ » 52 `magenta` ; libellé `SEUIL_COPY.faceLabel` `type.bodyS` 500
- [X] T042 [US2] Créer `src/screens/SeuilScreen.tsx` : `Ambient` ; padding 54/22/30 + safe area ; `Logo withWord` centré marge haut 44 ; `SeuilTitle` ; `Onde size={150}` centrée `flex:1`, `mode` `live` en `listening` sinon `idle`, `level` = `mic.level`, `accessibilityLabel` `SEUIL_COPY.ondeA11y` ; zone basse hauteur 150 (justifiée en bas, gap 10) : légende `type.bodyS` `ink2` marge bas 40 (`ask`/`listening`), sinon `PillButton` Face ID + `TextButton` e-mail en `hello` (pilule e-mail seule si `noBiometric`) ; zone basse masquée en fondu 300 ms pendant `biometric*`, `email`, `code` ; `Sheet` e-mail (titre `type.titleS`, `TextInput` h 58 rayon 20 fond `input` `type.body` placeholder `ink3`, `PillButton` désactivé si `!isValidEmail`) et code (`CodeBoxes` + `TextButton` « Renvoyer » après 30 s) ; `BiometricPanel` ; câblage via `useReducer(seuilMachine)` + `useServices()` (dépend de T037–T041)
- [X] T043 [US2] Effets du Seuil dans `src/screens/SeuilScreen.tsx` : `haptic.tap()` à +1300 ms et `TIMER_WELCOME` à 2700 ms ; tap Onde en `ask` ⇒ permission micro (refus ⇒ `MIC_DENIED`, tap suivant ⇒ `Linking.openSettings()`), `haptic.impact()`, `mic.start()`, `nameRecognizer.listen` ⇒ `NAME` + `store.setProfile` + `haptic.success()` ou `NO_SPEECH` ; `AppState` background ⇒ abort + `mic.stop()` + `BACKGROUND` ; Face ID ⇒ `biometric.authenticate()` ⇒ `BIO_OK` + `haptic.success()` + `store.setSession({ method:'biometric', token:'local-' + random, createdAt })` + `onDone()` après 700 ms, ou `BIO_FAIL` + `haptic.impact()` ; e-mail ⇒ `auth.sendCode` / `auth.verifyCode` au 6e chiffre ⇒ `store.setSession` + `haptic.success()` + `onDone()`, `wrong-code` ⇒ `haptic.impact()` ; nettoyer tous les timers au démontage ; `biometric.isAvailable()` au montage
- [X] T044 [US2] Créer `src/screens/HomePlaceholder.tsx` : `Ambient` + `Logo withWord` centré (1 mot) ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: US2 complète — le Seuil fonctionne seul (monté directement depuis `App.tsx`).

---

## Phase 5: User Story 3 - Le Splash (Priority: P2)

**Goal**: Signature animée de 2,7 s, passable au toucher, qui route vers le Seuil ou directement vers Home si session.

**Independent Test**: Lancement à froid, chronométrer 2,7 s ; toucher à 0,5 s ⇒ passage immédiat ; relance avec session ⇒ Home (scénarios 1, 3, 12, 13 de [quickstart.md](./quickstart.md)).

**Depends on**: Foundational uniquement (Ambient, Logo, theme, store). Le routage vers le Seuil utilise US2 si présente, sinon `HomePlaceholder`.

### Tests for User Story 3 ⚠️

- [X] T045 [P] [US3] Écrire `__tests__/splashTimeline.test.ts` pour `src/screens/splashTimeline.ts` : `haptic` à 1050 ms, `outAt` 2200, `done` 2700 (± 0) ; segments `glow {delay 200, dur 1600}`, `ring {0, 900}`, `dot {550, 800}`, `word {1100, 700}`, `out {2200, 500}` ; avec Reduce Motion, `ring.rotate` et `dot.overshoot` à 0
- [X] T046 [P] [US3] Écrire `__tests__/rootRouter.test.tsx` (RNTL, timers Jest, `ServicesProvider` avec store mémoire) : sans session ⇒ `splash` puis `seuil` à 2700 ms ; tap pendant le splash ⇒ `seuil` immédiat ; avec session + profil ⇒ `home` ; `SeuilScreen` `onDone` ⇒ `home`

### Implementation for User Story 3

- [X] T047 [P] [US3] Créer `src/screens/splashTimeline.ts` : constantes de chronologie dérivées de `motion.durations` et des keyframes du prototype (`ringIn` .9 s ease (.2,.9,.25,1) ; `dotIn` .8 s délai .55 s : translate(−8,−6) scale 0 → 55 % scale 1.1 → position finale, ease (.3,1.35,.5,1) ; `wordIn` .7 s délai 1.1 s ; `glowIn` 1.6 s délai .2 s : opacity 0/scale .6 → 60 % 1/1.08 → .8/1 ; `splashOut` .5 s à 2.2 s → opacity 0, scale 1.06, ease (.4,0,.2,1)) + variante Reduce Motion — rendre T045 vert
- [X] T048 [US3] Créer `src/screens/SplashScreen.tsx` selon [contracts/screens.md](./contracts/screens.md) : `Pressable` plein écran fond `bg`, centré, gap 26 ; bloc 96 × 96 : halo Skia 300 px `glow.splash` → transparent 62 % + `Blur 10`, anneau Skia `SweepGradient` (start 200°, violet → magenta → violet) masqué en anneau (rayon intérieur 86 %), point 36 px `magenta` à `left/top 50%` marge −10 avec ombre `magenta` 24 ; mot « prise » `type.titleS` taille 30/500 ls −3 % (flou simulé par opacity + translateY) ; animations Reanimated (`withDelay` + `withTiming`/`withSequence` + `Easing.bezier`) depuis `splashTimeline` ; `haptic.tap()` à 1050 ms ; `onDone()` à 2700 ms ou au tap (une seule fois) ; Reduce Motion ⇒ pas de rotation ni rebond (dépend de T047)
- [X] T049 [US3] Créer `src/navigation/RootRouter.tsx` : état `'boot'|'splash'|'seuil'|'home'` (data-model › RootRoute) ; `boot` lit `store.getSession()` + `store.getProfile()` ; `splash.onDone` ⇒ `home` si session et profil, sinon `seuil` ; `seuil.onDone` ⇒ `home` ; transition entre écrans en fondu + translateY 10→0 + scale .99→1 avec `withSpring(motion.souffle)` — rendre T046 vert
- [X] T050 [US3] Remplacer le contenu de `App.tsx` par `<ServicesProvider><RootRouter /></ServicesProvider>` (garder `DesignPreview` sous `EXPO_PUBLIC_DESIGN_PREVIEW`) ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: Les 3 stories fonctionnent ; parcours complet lancement → Splash → Seuil → Home → relance → Home.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Accessibilité, conformité visuelle, gates finales

- [X] T051 [P] Audit accessibilité dans `src/ui/*.tsx` et `src/screens/**/*.tsx` : cibles ≥ 44 pt (Onde, pilules, `TextButton`, cases code), `accessibilityRole`/`accessibilityLabel` sur chaque élément touchable, `accessibilityLiveRegion="polite"` sur le titre du Seuil, Reduce Motion vérifié sur Onde, Splash, Sheet (spring ⇒ timing sans dépassement)
- [X] T052 [P] Vérifier le contraste ≥ 4,5:1 de `ink` et `ink2` sur `bg` et sur `sheet` dans les deux thèmes ; ajouter les assertions dans `__tests__/theme.test.ts` (calcul de luminance relative WCAG avec composition alpha sur `bg`) (SC-007)
- [ ] T053 Comparaison visuelle côte à côte avec `design-reference/prise-prototype.html` (390 × 844) pour Splash et chaque étape du Seuil, sombre et clair ; ajuster uniquement via `src/theme/theme.ts` (intensités de flou, tailles) et consigner les écarts acceptés dans `specs/001-design-foundations-seuil/quickstart.md` (SC-006)
- [ ] T054 Mesurer la fluidité avec le Perf Monitor (≥ 58 fps sur Splash, Seuil `listening`, ouverture de `Sheet`) sur device ; corriger tout calcul JS dans les boucles de frame (SC-005)
- [ ] T055 Exécuter tous les scénarios de [quickstart.md](./quickstart.md) (Expo Go + development build pour Face ID) ; puis gates finales `npx tsc --noEmit` (exit 0) et `npm test` (tout vert) affichés au terminal

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : aucune dépendance.
- **Foundational (Phase 2)** : dépend de Setup — bloque toutes les stories.
- **US1 (Phase 3)** : dépend de Foundational.
- **US2 (Phase 4)** : dépend de Foundational **et de US1** (Glass, Sheet, Scrim, boutons, Onde).
- **US3 (Phase 5)** : dépend de Foundational uniquement ; peut être menée en parallèle de US1/US2. T049–T050 câblent `SeuilScreen` s'il existe.
- **Polish (Phase 6)** : après les stories visées.

### Within Each User Story

- Tests écrits d'abord et en échec, puis logique pure (math, machine, services), puis composants, puis écran, puis câblage.
- Chaque phase se termine par `npx tsc --noEmit` exit 0 + `npm test` vert (constitution III).

### Parallel Opportunities

- Setup : T003, T004, T005 en parallèle.
- Foundational : T008, T009, T010, T012, T013 en parallèle après T007.
- US1 : T016, T017 ; puis T018, T019, T020, T022 en parallèle.
- US2 : T026–T030 en parallèle ; puis T031–T036 en parallèle.
- US3 (dès la fin de Phase 2) : T045, T046, T047 en parallèle, et toute la story en parallèle de US1.
- Polish : T051, T052.

---

## Parallel Example: User Story 2

```bash
# Tests d'abord :
Task: "seuilMachine.test.ts — transitions SeuilStep"
Task: "mockAuth.test.ts — succès / wrong-code / expired / offline / too-soon"
Task: "email.test.ts — isValidEmail"
Task: "mockNameRecognizer.test.ts — name / no-speech / cancelled"
Task: "wordBudget.test.ts — ≤ 12 mots par étape"

# Puis services et logique pure :
Task: "src/features/seuil/copy.ts"
Task: "src/features/seuil/email.ts"
Task: "src/services/auth.ts (MockAuthService)"
Task: "src/services/biometric.ts"
Task: "src/services/mic.ts"
Task: "src/services/nameRecognizer.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 Setup → Phase 2 Foundational.
2. Phase 3 US1 → **STOP and VALIDATE** avec `DesignPreview` dans les deux thèmes.
3. Tout écart visuel se corrige ici, avant de construire des écrans dessus.

### Incremental Delivery

1. Setup + Foundational → l'app démarre thémée.
2. US1 → design system validé (MVP).
3. US2 → Seuil complet (entrée réelle dans l'app).
4. US3 → Splash + routage par session.
5. Polish → accessibilité, perfs, conformité prototype.

---

## Notes

- [P] = fichiers différents, sans dépendance sur une tâche incomplète.
- Aucune couleur, rayon, espacement ou durée en dur hors `src/theme/theme.ts` (T015 l'impose).
- Ne jamais marquer une tâche terminée sans `npx tsc --noEmit` exit 0 au terminal (CLAUDE.md).
- Committer après chaque tâche ou groupe logique.
