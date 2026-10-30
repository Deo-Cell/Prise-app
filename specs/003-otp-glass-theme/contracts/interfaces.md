# Contracts — 003

## `AuthService` (étendu) — `src/services/auth.ts`

```ts
interface AuthService {
  sendCode(email): Promise<SendResult>;      // inchangé ; resendAfterMs = 60 000
  verifyCode(email, code): Promise<VerifyResult>;
  signOut(): Promise<void>;                  // NOUVEAU
}
```

## `SupabaseAuthService` — `src/services/supabaseAuth.ts`

```ts
type OtpAuthClient = Pick<SupabaseClient['auth'], 'signInWithOtp' | 'verifyOtp' | 'signOut'>;
class SupabaseAuthService implements AuthService {
  constructor(auth: OtpAuthClient, opts?: { now?: () => number; expiryMs?: number });
}
```
Mapping d'erreurs : research R1.

## `src/services/supabase.ts` (étendu)

`import 'react-native-url-polyfill/auto'` en tête ; `export const isSupabaseConfigured: boolean`.

## `ThemeProvider` (comportement)

`useTheme().scheme` suit `Appearance` en direct quand `mode === 'system'` (listener + `AppState`). API publique inchangée.

## `src/ui/glassMode.ts`

```ts
function useGlassMode(): 'native' | 'recipe' | 'opaque';
```

## `Glass` (comportement)

Props inchangées (`level`, `radius`, `tint`, `style`). Rendu selon `useGlassMode()` (research R4). `testID="glass"` conservé ; en `native` : `testID="glass-native"` sur le `GlassView`.

## `src/features/dock/lens.ts`

```ts
clampLens(x: number, tabW: number): number            // [0, tabW]
snapIndex(x: number, tabW: number): 0 | 1
lensStretch(vx: number, reduced: boolean): number      // [0, 0.25]
lensTransform(stretch: number, lift: number): { scaleX: number; scaleY: number; scale: number }
```

## `FloatingDock` (comportement)

Props inchangées. Ajout : glissé de la lentille (research R5) ; `testID="dock-lens"`.

## `CodeBoxes` (comportement)

`TextInput` `testID="code-input"` en `absoluteFill` au-dessus des cases, `opacity 0.01` ; chiffres uniquement, 6 max.

## `ProfileSheet` — rangée Thème

Libellé courant : « Système » | « Sombre » | « Clair » ; toucher ⇒ valeur suivante + `haptic.notch()`.
