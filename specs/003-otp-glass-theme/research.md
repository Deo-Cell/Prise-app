# Research — 003 OTP, Liquid Glass natif, thème temps réel

Versions vérifiées dans `node_modules` (SDK 58) : `expo-glass-effect` 58.0.5 (installé), `@supabase/supabase-js` 2.118.0, `react-native-gesture-handler` 3.3 (API hooks v3), Reanimated 4.7.

## R1. OTP réel — Supabase Auth (US1)

- **Decision**: `SupabaseAuthService implements AuthService` (`src/services/supabaseAuth.ts`), construit avec le sous-objet `auth` du client (injection ⇒ testable sans réseau).
  - `sendCode(email)` → `auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`.
  - `verifyCode(email, code)` → `auth.verifyOtp({ email, token: code, type: 'email' })` ⇒ `Session { method: 'email', email, token: access_token }`.
  - `signOut()` (nouveau dans le port) → `auth.signOut()`.
- **Mapping des erreurs** (codes auth-js) : `over_email_send_rate_limit` / `over_request_rate_limit` / statut 429 ⇒ `too-soon` ; erreur réseau (`AuthRetryableFetchError`, statut 0) ⇒ `offline` ; `otp_expired` ⇒ **`expired` si `now − sentAt ≥ expiryMs` sinon `wrong-code`** (GoTrue renvoie `otp_expired` pour un code faux comme pour un code périmé : « Token has expired or is invalid »).
- **Délais** : `resendAfterMs = 60 000` (limite par défaut Supabase) ; `expiryMs = 3 600 000` (expiration OTP par défaut). Le Seuil lit `resendAfterMs` du résultat d'envoi au lieu de la constante 30 s.
- **Sélection** : `ServicesProvider` choisit `SupabaseAuthService` si `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY` sont définies et différentes des placeholders, sinon `MockAuthService` (FR-007). En Jest, aucune variable ⇒ mock.
- **Client** : `src/services/supabase.ts` (existant, adaptateur SecureStore) ; ajouter `import 'react-native-url-polyfill/auto'` (recommandé par Supabase pour React Native) et `isSupabaseConfigured`. Rafraîchissement : `startAutoRefresh()` / `stopAutoRefresh()` sur `AppState`.
- **Mock** : `MockAuthService` passe à `resendAfterMs = 60 000` et gagne `signOut()` (no-op).
- **Alternatives considered**: lien magique (deep link) — rejeté (DESIGN.md §6 impose le code à 6 chiffres, et le lien sort de l'app).
- **Risque** : `expo-secure-store` avertit au-delà de 2 048 octets ; une session Supabase peut dépasser. Acceptable sur iOS (Keychain) ; à surveiller.

## R2. Saisie du code (D1)

- **Decision**: `TextInput` en `StyleSheet.absoluteFill` **au-dessus** des 6 cases, `opacity: 0.01`, `color: transparent`, `caretHidden`, `keyboardType="number-pad"`, `textContentType="oneTimeCode"`, `autoComplete="one-time-code"`, `maxLength={6}` ; `onChangeText` ne garde que les chiffres (collage / remplissage auto ⇒ 6 cases d'un coup). Focus forcé après l'entrée de la feuille (`motion.durations.sheet`) en plus de `autoFocus`. Le `Pressable` englobant devient inutile.
- `StyleSheet.absoluteFillObject` (cité dans la directive) n'existe plus dans les types RN 0.88 ⇒ `StyleSheet.absoluteFill`.

## R3. Thème temps réel (D3)

- **Decision**: `ThemeProvider` remplace `useColorScheme()` par un état `system` initialisé avec `Appearance.getColorScheme()`, mis à jour par `Appearance.addChangeListener(({ colorScheme }) => …)` et relu sur `AppState` → `active` (changement survenu en arrière-plan). `ThemeMode` (`system | dark | light`) existe déjà et reste compatible avec les préférences enregistrées (FR-013).
- **Profil** : la rangée Thème cycle `system → dark → light → system` ; libellés « Système », « Sombre », « Clair ».
- **Verre natif** : `GlassView colorScheme={scheme}` (l'app a son propre réglage, cf. doc `colorScheme`).

## R4. Liquid Glass natif (D2)

- **Decision**: hook `useGlassMode(): 'native' | 'recipe' | 'opaque'` (`src/ui/glassMode.ts`) :
  - `opaque` si `AccessibilityInfo.isReduceTransparencyEnabled()` (+ écoute `reduceTransparencyChanged`) ;
  - `native` si `Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable()` ;
  - sinon `recipe` (3 couches de 002, inchangées).
- **`Glass`** : en `native`, `GlassView glassEffectStyle="regular"` + `colorScheme`, `tintColor` = `glassTint.thick` pour le niveau épais (aucune teinte pour le fin), bordure hairline + rayon conservés, liseré spéculaire peint retiré (FR-016), teinte voix Skia conservée par-dessus. En `opaque`, aplat `sheet`.
- **Tokens** : `glassTint.thick` dark `rgba(22,20,34,0.35)` / light `rgba(255,255,255,0.35)` (dérivés de `sheet`, alpha abaissé pour laisser la réfraction visible).
- **Alternatives considered**: `BlurView` seul — c'est la recette actuelle ; ne reproduit pas la réfraction (DESIGN.md §2).

## R5. Dock en verre + lentille glissable (US3, Q1: C)

- **Decision**: `GlassContainer` contenant la capsule (`GlassView` regular) et la lentille (`Animated.createAnimatedComponent(GlassView)`, `glassEffectStyle="clear"`, `isInteractive`) ; en `recipe`/`opaque`, capsule `Glass thick` + pilule `tabOn` (002).
- **Geste** : `usePanGesture` (RNGH v3) sur la rangée d'onglets, `activeOffsetX: [-6, 6]`, `failOffsetY: [-12, 12]` (les touchers simples restent des `Pressable`).
  - `onActivate` : `startX = x` ; `lift → 1`.
  - `onUpdate` : `x = clamp(startX + translationX, 0, tabW)` ; `stretch = min(0.25, |velocityX| / 4000)` ; onglet survolé `round(x / tabW)` ⇒ JS (couleur du libellé).
  - `onDeactivate` : `index = round(x / tabW)` ; `x → withSpring(index × tabW, geste)` ; `stretch, lift → 0` ; si `index ≠ actif` ⇒ `haptic.tap()` + `onChange`.
  - Rendu : `scaleX = 1 + stretch`, `scaleY = 1 − stretch × 0.4` (≤ −10 %), `scale = 1 + lift × 0.06`. Reduce Motion ⇒ `stretch = lift = 0`, `withTiming`.
- **Logique pure testée** : `src/features/dock/lens.ts` (`clampLens`, `snapIndex`, `lensStretch`, `lensTransform`).

## R6. Constitution II

La constitution impose « 3 couches (BlurView, LinearGradient, bordure spéculaire) ». DESIGN.md §2 : « Sur iOS 26+, préférer les matériaux natifs Liquid Glass si exposés ». Le plan applique le natif sur iOS 26+ en gardant bordure, rayon et teinte du thème, et la recette 3 couches partout ailleurs — écart justifié dans `plan.md › Complexity Tracking`.
