---

description: "Task list — 003 OTP réel, Liquid Glass natif, thème iOS temps réel"
---

# Tasks: Déblocage OTP du Seuil, Liquid Glass natif et thème iOS en temps réel

**Input**: `specs/003-otp-glass-theme/` — [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/interfaces.md](./contracts/interfaces.md), [directives.md](./directives.md), [quickstart.md](./quickstart.md)

**Tests**: Inclus (constitution III). Tests d'abord, en échec avant implémentation.

## Format: `[ID] [P?] [Story] Description`

US1 = OTP réel · US2 = thème temps réel · US3 = Liquid Glass + Dock glissant

---

## Phase 1: Setup

- [X] T001 Vérifier `expo-glass-effect` (~58.0.5) dans `package.json` (installé en plan) ; installer `react-native-url-polyfill` avec `npx expo install react-native-url-polyfill`
- [X] T002 [P] Ajouter à `jest.setup.ts` un mock de `expo-glass-effect` : `GlassView` et `GlassContainer` rendent un `View` (props transmises, `testID` conservé), `isLiquidGlassAvailable` et `isGlassEffectAPIAvailable` sont des `jest.fn(() => false)` ; mock de `react-native-url-polyfill/auto` (module vide)
- [X] T003 Vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

---

## Phase 2: Foundational

- [X] T004 Étendre `AuthService` dans `src/services/auth.ts` : ajouter `signOut(): Promise<void>` ; `MockAuthService` : `signOut` no-op, `RESEND_AFTER_MS = 60_000` ; mettre à jour `__tests__/mockAuth.test.ts` (renvoi bloqué jusqu'à 60 s, `resendAfterMs: 60_000`)
- [X] T005 [P] Ajouter `glassTint: { thick: string }` à `Palette` dans `src/theme/theme.ts` — dark `rgba(22,20,34,0.35)`, light `rgba(255,255,255,0.35)` ; et `size.lensStretchMax 0.25`, `size.lensSquash 0.4`, `size.lensLift 0.06`, `size.lensVelocity 4000` ; `motion.durations` inchangé

**Checkpoint**: port d'auth étendu, tokens prêts.

---

## Phase 3: User Story 1 - Vrai code OTP (Priority: P1) 🎯 MVP

**Goal**: e-mail réel + vérification Supabase ; saisie fiable ; renvoi 60 s ; déconnexion révoquée.

**Independent Test**: scénarios 1–6 de [quickstart.md](./quickstart.md) ; en Jest, faux client `auth`.

### Tests ⚠️

- [X] T006 [P] [US1] Écrire `__tests__/supabaseAuth.test.ts` (faux `auth` : `signInWithOtp`, `verifyOtp`, `signOut` en `jest.fn`, horloge injectée) : e-mail invalide ⇒ `invalid-email` sans appel ; envoi OK ⇒ `signInWithOtp({ email, options: { shouldCreateUser: true } })` et `{ ok: true, resendAfterMs: 60000 }` ; erreur `code: 'over_email_send_rate_limit'` ou `status: 429` ⇒ `too-soon` ; erreur `status: 0` / `name: 'AuthRetryableFetchError'` ⇒ `offline` ; vérif OK ⇒ `verifyOtp({ email, token, type: 'email' })` et session `{ method: 'email', email, token: access_token }` ; `otp_expired` avant 3 600 000 ms ⇒ `wrong-code`, après ⇒ `expired` ; `signOut()` appelle `auth.signOut()`
- [X] T007 [P] [US1] Écrire `__tests__/authSelection.test.ts` pour `selectAuthService(env, makeSupabase)` (`src/services/authSelection.ts`) : URL et clé absentes ou placeholders (`placeholder.supabase.co`, `placeholder-anon-key`, `your-project`) ⇒ `MockAuthService` ; présentes ⇒ service Supabase
- [X] T008 [P] [US1] Écrire `__tests__/codeBoxes.test.tsx` : `code-input` a `StyleSheet.absoluteFill` + `opacity 0.01` et est rendu après les 6 cases ; `changeText('48 29a16')` ⇒ `onChange('482916')` ; `keyboardType="number-pad"`, `textContentType="oneTimeCode"`
- [X] T009 [P] [US1] Écrire `__tests__/noSecrets.test.ts` : aucun fichier versionné hors `.env*` (`git ls-files`) ne contient un JWT (`eyJ[A-Za-z0-9_-]{10,}\.`) ni une URL `https://[a-z0-9]{20}\.supabase\.co` (SC-004)

### Implementation

- [X] T010 [US1] Créer `src/services/supabaseAuth.ts` : `type OtpAuthClient = Pick<SupabaseClient['auth'], 'signInWithOtp' | 'verifyOtp' | 'signOut'>` ; `class SupabaseAuthService implements AuthService` (constructeur `(auth, { now = Date.now, expiryMs = 3_600_000 })`, garde `sentAt` par e-mail) avec le mapping d'erreurs de research R1 — rendre T006 vert
- [X] T011 [US1] Modifier `src/services/supabase.ts` : `import 'react-native-url-polyfill/auto';` en première ligne ; exporter `supabaseEnv = { url, anonKey }` (lu de `process.env.EXPO_PUBLIC_SUPABASE_*`) et `isSupabaseConfigured` ; garder le client existant
- [X] T012 [US1] Créer `src/services/authSelection.ts` : `isConfigured(env)` (non vides et non placeholders) et `selectAuthService(env, makeSupabase: () => AuthService)` ⇒ mock sinon — rendre T007 vert ; dans `src/services/ServicesProvider.tsx` utiliser `selectAuthService(supabaseEnv, () => new SupabaseAuthService(require('./supabase').supabase.auth))` (chargement paresseux du client), une seule instance (`useRef`/module) ; gérer `startAutoRefresh` / `stopAutoRefresh` sur `AppState` quand Supabase est actif
- [X] T013 [US1] Réécrire `src/screens/seuil/CodeBoxes.tsx` (D1) : supprimer le `Pressable` et le style `hidden` 1 × 1 ; `TextInput` `testID="code-input"` rendu **après** la rangée, style `[StyleSheet.absoluteFill, { opacity: 0.01, color: transparent }]`, `caretHidden`, `keyboardType="number-pad"`, `textContentType="oneTimeCode"`, `autoComplete="one-time-code"`, `maxLength={6}`, `autoFocus` + `focus()` différé de `motion.durations.sheet` ; `onChangeText` ⇒ chiffres uniquement, 6 max, `haptic.tap()` si ajout — rendre T008 vert
- [X] T014 [US1] Modifier `src/screens/SeuilScreen.tsx` : mémoriser `resendAfterMs` renvoyé par `sendCode` (au lieu de `motion.durations.resendAfter`) pour l'apparition de « Renvoyer » ; `too-soon` ⇒ `haptic.impact()` sans changement d'étape
- [X] T015 [US1] Modifier `src/navigation/RootRouter.tsx` : `onSignOut` ⇒ `auth.signOut()` (erreurs ignorées) puis `store.clearSession()` puis `seuil` ; ajouter au test `__tests__/rootRouter.test.tsx` un `auth` espion vérifiant `signOut` appelé ; T009 vert ; `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: entrée par e-mail réelle possible.

---

## Phase 4: User Story 2 - Thème qui suit iOS en direct (Priority: P1)

**Independent Test**: scénarios 7–9 de [quickstart.md](./quickstart.md).

### Tests ⚠️

- [X] T016 [P] [US2] Écrire `__tests__/themeLive.test.tsx` : `jest.spyOn(Appearance, 'getColorScheme')` + capture du listener de `Appearance.addChangeListener` ; mode `system` : `light` initial ⇒ `scheme 'light'` ; listener `{ colorScheme: 'dark' }` ⇒ `'dark'` ; `AppState` `change → 'active'` relit `getColorScheme()` ; mode `dark` ignore le listener ; désinscription au démontage (`remove` appelé)
- [X] T017 [P] [US2] Ajouter à `__tests__/rootRouter.test.tsx` : feuille Profil, rangée Thème affiche « Système » par défaut ; touchers successifs ⇒ `state.theme` `dark` → `light` → `system` et libellés « Sombre » → « Clair » → « Système »

### Implementation

- [X] T018 [US2] Modifier `src/theme/ThemeProvider.tsx` (D3) : remplacer `useColorScheme()` par un état initialisé avec `Appearance.getColorScheme()`, mis à jour par `Appearance.addChangeListener(({ colorScheme }) => …)` et par `AppState.addEventListener('change', s => s === 'active' && …getColorScheme())` ; nettoyage des deux abonnements — rendre T016 vert
- [X] T019 [US2] Modifier `src/screens/ProfileSheet.tsx` : `PROFILE_COPY.system = 'Système'` ; rangée Thème : libellé selon `mode` (`useThemePreference().mode`) ; toucher ⇒ `setMode(next)` avec `system → dark → light → system` + `haptic.notch()` — rendre T017 vert ; `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: thème en direct.

---

## Phase 5: User Story 3 - Liquid Glass natif + Dock glissant (Priority: P2)

**Independent Test**: scénarios 10–13 de [quickstart.md](./quickstart.md) (iOS 26) ; en Jest, mode verre forcé par mocks.

### Tests ⚠️

- [X] T020 [P] [US3] Écrire `__tests__/lens.test.ts` pour `src/features/dock/lens.ts` : `clampLens(-5, 119)=0`, `clampLens(200, 119)=119` ; `snapIndex(59, 119)=0`, `snapIndex(60, 119)=1` ; `lensStretch(0,false)=0`, `lensStretch(2000,false)=0.25`, `lensStretch(400,false)=0.1`, `lensStretch(-400,false)=0.1`, `lensStretch(4000,true)=0` ; `lensTransform(0.25, 1)` ⇒ `{ scaleX: 1.25, scaleY: 0.9, scale: 1.06 }`
- [X] T021 [P] [US3] Écrire `__tests__/glassMode.test.tsx` : `isLiquidGlassAvailable`/`isGlassEffectAPIAvailable` ⇒ `true` + `Platform.OS 'ios'` ⇒ `native` ; l'un `false` ⇒ `recipe` ; `AccessibilityInfo.isReduceTransparencyEnabled` ⇒ `true` ⇒ `opaque` ; `Glass` en `native` rend `glass-native` sans `glass-specular` ni `blur`, avec `colorScheme` = scheme courant ; en `opaque` rend l'aplat `sheet`

### Implementation

- [X] T022 [P] [US3] Créer `src/features/dock/lens.ts` (fonctions pures worklet de T020, constantes depuis `size.lensStretchMax`, `size.lensSquash`, `size.lensLift`, `size.lensVelocity`) — rendre T020 vert
- [X] T023 [US3] Créer `src/ui/glassMode.ts` : `useGlassMode()` — état `reduce` via `AccessibilityInfo.isReduceTransparencyEnabled()` + `AccessibilityInfo.addEventListener('reduceTransparencyChanged', …)` ; `native` calculé une fois (`Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable()`, protégé par `try/catch`)
- [X] T024 [US3] Modifier `src/ui/Glass.tsx` : selon `useGlassMode()` — `native` : `GlassView testID="glass-native" glassEffectStyle="regular" colorScheme={t.scheme} tintColor={level === 'thick' ? t.glassTint.thick : undefined}` en `absoluteFill` dans le conteneur arrondi (bordure hairline, rayon, ombre conservés ; pas de `BlurView`, pas de gradient, pas de liseré) ; `opaque` : aplat `t.sheet` ; `recipe` : rendu 002 inchangé ; teinte voix Skia conservée dans les trois — rendre T021 vert
- [X] T025 [US3] Modifier `src/ui/FloatingDock.tsx` : en `native`, envelopper dans `GlassContainer`, capsule = `GlassView` regular (via `Glass level="thick"`), lentille = `Animated.createAnimatedComponent(GlassView)` `glassEffectStyle="clear"` `isInteractive` `testID="dock-lens"` ; sinon pilule `tabOn` (002) avec le même `testID` ; transform `[translateX: x, scaleX, scaleY, scale]` via `lensTransform`
- [X] T026 [US3] Ajouter le glissé à `src/ui/FloatingDock.tsx` (research R5) : `usePanGesture({ activeOffsetX: [-6, 6], failOffsetY: [-12, 12], onActivate, onUpdate, onDeactivate })` + `GestureDetector` autour de la rangée ; `onUpdate` : `x = clampLens(start + translationX)`, `stretch = lensStretch(velocityX, reduced)`, `lift = reduced ? 0 : 1`, survol ⇒ `runOnJS(setHover)` (libellé survolé en `ink`) ; `onDeactivate` : `snapIndex`, `x → withSpring(index × tabW, geste)` (Reduce Motion ⇒ `withTiming`), `stretch/lift → withSpring(0)`, si index ≠ actif ⇒ `runOnJS` `haptic.tap()` + `onChange` ; les `Pressable` d'onglet restent pour les touchers simples
- [X] T027 [US3] Mettre à jour `__tests__/floatingDock.test.tsx` (envelopper dans `GestureHandlerRootView`) : `dock-lens` présent ; comportement des touchers inchangé ; `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: verre natif + Dock glissant.

---

## Phase 6: Polish

- [X] T028 [P] `__tests__/styleLiterals.test.ts` vert sur les fichiers modifiés (aucune couleur hors `src/theme`)
- [X] T029 Bundle iOS réel : `CI=1 npx expo export --platform ios --output-dir <scratchpad>` sans erreur (polyfill, glass-effect, supabase hors mocks)
- [X] T030 Consigner dans `specs/003-otp-glass-theme/quickstart.md` les écarts et la configuration Supabase restante (modèle d'e-mail `{{ .Token }}`)
- [ ] T031 Scénarios manuels 1–13 de [quickstart.md](./quickstart.md) (e-mail réel, iOS 26, device)
- [X] T032 Gates finales : `npx tsc --noEmit` (exit 0) et `npm test` (100 %)

---

## Dependencies & Execution Order

- Setup → Foundational → US1 / US2 / US3 (indépendantes entre elles ; US1 et US3 touchent des fichiers distincts ; US2 et US1 partagent `rootRouter.test.tsx` ⇒ T015 avant T017).
- Dans chaque story : tests → logique pure → composants → câblage → gates.

### Parallel Opportunities

- T002 ; T005 ; T006–T009 ; T016–T017 (fichiers distincts sauf note ci-dessus) ; T020–T022 ; T028.

## Parallel Example: User Story 1

```bash
Task: "supabaseAuth.test.ts"
Task: "authSelection.test.ts"
Task: "codeBoxes.test.tsx"
Task: "noSecrets.test.ts"
```

## Implementation Strategy

MVP = US1 (déblocage). Puis US2 (thème), puis US3 (verre). Gates `tsc` + `npm test` à chaque checkpoint.
