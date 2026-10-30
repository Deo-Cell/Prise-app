# Research — 001 Fondations, Splash et Seuil

Toutes les versions sont alignées sur `expo/bundledNativeModules.json` (Expo SDK 58, RN 0.88, React 19.3).

## R1. Rendu de l'Onde, des halos et de la teinte radiale

- **Decision**: `@shopify/react-native-skia` 2.14.0, piloté par des shared values Reanimated (`useFrameCallback`, `useDerivedValue`) passées directement aux props Skia.
- **Rationale**: DESIGN.md §5.1 le recommande ; seul moyen de faire des SweepGradient + masques d'anneau + RadialGradient flouté sur le thread UI (constitution V). `expo-linear-gradient` ne sait pas faire de radial : les halos `glow.*` et la teinte de verre (FR-007) passent aussi par Skia.
- **Alternatives considered**: `react-native-svg` (déjà présent en transitif) — pas de sweep gradient natif ni de flou performant ; images PNG pré-rendues pour les halos — non thémables, contraires au principe des tokens.

## R2. Animation et UI thread

- **Decision**: `react-native-reanimated` 4.7.1 + `react-native-worklets` 0.13.0 (plugin Babel `react-native-worklets/plugin`). Deux ressorts nommés exportés depuis `theme.ts` : `spring.geste`, `spring.souffle`. Courbes CSS du prototype traduites en `Easing.bezier(...)` pour les séquences chronométrées (Splash, lettres du Seuil).
- **Rationale**: Constitution V. Reanimated 4 requiert worklets séparé.
- **Reduce Motion**: `useReducedMotion()` de Reanimated ; quand vrai, rotation d'anneau et rebond désactivés (ressort → `withTiming` sans dépassement), fondus conservés.
- **Alternatives considered**: `Animated` RN — JS thread, rejeté par la constitution.

## R3. Matériau verre

- **Decision**: recette 3 couches de DESIGN.md §2 : `expo-blur` `BlurView` (intensity 40 fin / 70 épais, `tint` = `theme.blurTint`) → `expo-linear-gradient` (fin) ou aplat `sheet` (épais) → bordure hairline + liseré spéculaire `View` absolue. Teinte optionnelle en Skia `RadialGradient`.
- **Rationale**: conforme à la constitution II (« 3 couches superposées »). Le matériau natif iOS 26 Liquid Glass n'est pas exposé de façon stable par Expo SDK 58 ; réévaluer plus tard derrière la même API `Glass`.
- **Alternatives considered**: `expo-glass-effect` (iOS 26 uniquement, pas de rendu Android/ancien iOS) — gardé comme évolution possible derrière le même composant.

## R4. Thème et préférence utilisateur

- **Decision**: `ThemeProvider` React Context exposant `useTheme()` → `{ ...palette, scheme, space, radius, type, motion }`. Schéma = préférence (`system|dark|light`) sinon `useColorScheme()`. **`app.json` → `userInterfaceStyle: "automatic"`** (actuellement `"light"`, ce qui bloquerait le mode sombre).
- **Rationale**: FR-002 ; un seul point d'accès aux tokens (FR-003).
- **Alternatives considered**: bibliothèque de styling (Tamagui, NativeWind) — surcoût, et le design system impose ses propres tokens.

## R5. Couleurs oklch sans équivalent hex dans DESIGN.md

- **Decision**: conversion sRGB calculée (OKLab → sRGB linéaire → gamma), stockée dans `theme.ts` avec l'oklch d'origine en commentaire :
  | Token | oklch | hex | alpha |
  |---|---|---|---|
  | dark `glow.ambient` | 0.55 0.22 310 | `#983ACE` | .32 |
  | dark `glow.blob` | 0.60 0.22 335 | `#C939B3` | .22 |
  | light `glow.ambient` | 0.70 0.20 315 | `#CC70F2` | .22 |
  | light `glow.blob` | 0.70 0.20 330 | `#E068D8` | .16 |
  | `glow.splash` (proto) | 0.60 0.22 320 | `#B744CF` | .45 |
- **Rationale**: DESIGN.md §1.2 note « RN ne lit pas oklch : utiliser les hex » ; ces valeurs ne sont pas inventées mais converties (constitution II). `violet`/`magenta` gardent les hex DESIGN.md (font foi).

## R6. Niveau micro pour l'Onde `live`

- **Decision**: `expo-audio` ~58.0.10, `useAudioRecorder` avec `isMeteringEnabled: true`, échantillonnage ~30 Hz via `useAudioRecorderState(recorder, 33)`. dBFS → 0–1 : `clamp((db + 60) / 60)`. Pas de fichier conservé (enregistrement supprimé à l'arrêt). Lissage `amp += (target − amp) × 0.14` dans le worklet de frame.
- **Rationale**: DESIGN.md §5.1 / §7. Permission micro via `requestRecordingPermissionsAsync` ; refus → légende « Autoriser le micro » (spec Edge Cases).
- **Alternatives considered**: `expo-av` (déprécié).

## R7. Reconnaissance du prénom (simulée — Q1: B)

- **Decision**: port `NameRecognizer` (`listen(signal) → Promise<NameResult>`). Implémentation `MockNameRecognizer` : attend la parole (niveau > 0,05 pendant ≥ 400 ms cumulés) puis le silence (≥ 700 ms) ou 2,6 s max, renvoie `"Alex"` ; timeout 6 s sans parole → `{ kind: 'no-speech' }`.
- **Rationale**: le Seuil réagit au vrai micro, la future brique `expo-speech-recognition` remplacera l'implémentation sans toucher l'écran (FR-018).

## R8. Authentification (Face ID réel, e-mail simulé — Q2: B)

- **Decision**:
  - `BiometricAuth` → `expo-local-authentication` ~58.0.2 (`hasHardwareAsync`, `isEnrolledAsync`, `authenticateAsync({ disableDeviceFallback: true })`). Plugin config `faceIDPermission` dans `app.json`.
  - `AuthService` (port) → `MockAuthService` : `sendCode(email)` / `verifyCode(email, code)`. Code de démo `482916` (prototype), expiration 10 min, renvoi après 30 s, latence simulée 600 ms, modes forcés (`offline`, `expired`) injectables pour les tests (FR-025).
- **Rationale**: Face ID n'est pas disponible dans Expo Go iOS → validation biométrique sur **development build** (`npx expo run:ios`). Le reste fonctionne dans Expo Go.
- **Alternatives considered**: Supabase Auth maintenant — reporté par décision utilisateur.

## R9. Persistance

- **Decision**: `expo-secure-store` ~58.0.2 pour `Session`, `LocalProfile`, `ThemePreference` (3 petites clés JSON).
- **Rationale**: une seule dépendance ; la session doit être chiffrée ; les volumes sont infimes.
- **Alternatives considered**: AsyncStorage — non chiffré, dépendance supplémentaire.

## R10. Navigation

- **Decision**: routeur racine minimal par machine d'état (`'boot' | 'splash' | 'seuil' | 'home'`) avec transition `spring.souffle` ; pas de bibliothèque de navigation pour cette fonctionnalité.
- **Rationale**: 3 écrans, aucune pile, pas de deep link. Le Dock à 2 onglets (fonctionnalité future) est un composant custom de toute façon.
- **Alternatives considered**: `expo-router` — à réévaluer quand Aujourd'hui/Atelier/feuilles arriveront ; le routeur racine est isolé dans un seul fichier pour faciliter la migration.

## R11. Tests

- **Decision**: `jest-expo` ~58.0.12 + `@testing-library/react-native`, script `npm test`. Tests unitaires purs : machine d'état du Seuil, `MockAuthService`, validation e-mail, conversion dB → amplitude + lissage, comptage de mots ≤ 12 par étape, chronologie du Splash. Mocks Jest pour Skia, Reanimated, expo-blur, expo-haptics.
- **Rationale**: constitution III ; `npm test` exigé par CLAUDE.md mais absent du `package.json`.

## R12. Polices

- **Decision**: `@expo-google-fonts/outfit` (déjà installé) — `Outfit_300Light`, `Outfit_400Regular`, `Outfit_500Medium` via `useFonts` ; `expo-splash-screen` natif maintenu jusqu'au chargement, puis Splash animé (FR-004). Codes et chiffres : `fontVariant: ['tabular-nums']`.
