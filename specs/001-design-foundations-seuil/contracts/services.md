# Contract — Services (ports remplaçables)

Les écrans ne dépendent que de ces interfaces, injectées par `ServicesProvider`. Les implémentations simulées seront remplacées sans toucher aux écrans (FR-018, FR-019).

## `MicLevel` — `src/services/mic.ts`

```ts
interface MicLevel {
  requestPermission(): Promise<'granted' | 'denied'>;
  start(): Promise<void>;               // démarre le metering, met à jour `level`
  stop(): Promise<void>;                // arrête et supprime l'enregistrement
  level: SharedValue<number>;           // 0–1, ~30 Hz, dBFS mappé (db + 60) / 60
}
```
Implémentation réelle : `expo-audio`.

## `NameRecognizer` — `src/services/nameRecognizer.ts`

```ts
type NameResult = { kind: 'name'; firstName: string } | { kind: 'no-speech' } | { kind: 'cancelled' };
interface NameRecognizer {
  listen(opts: { level: SharedValue<number>; signal: AbortSignal }): Promise<NameResult>;
}
```
`MockNameRecognizer` : parole ≥ 400 ms puis silence ≥ 700 ms (ou 2,6 s max) → `'Alex'` ; 6 s sans parole → `no-speech` ; abort → `cancelled`.

## `BiometricAuth` — `src/services/biometric.ts`

```ts
interface BiometricAuth {
  isAvailable(): Promise<boolean>;                         // hardware && enrolled
  authenticate(): Promise<'success' | 'failed' | 'cancelled'>;
}
```
Implémentation réelle : `expo-local-authentication`, `disableDeviceFallback: true`.

## `AuthService` — `src/services/auth.ts`

```ts
type SendResult   = { ok: true; resendAfterMs: number } | { ok: false; reason: 'invalid-email' | 'offline' | 'too-soon' };
type VerifyResult = { ok: true; session: Session } | { ok: false; reason: 'wrong-code' | 'expired' | 'offline' };
interface AuthService {
  sendCode(email: string): Promise<SendResult>;
  verifyCode(email: string, code: string): Promise<VerifyResult>;
}
```
`MockAuthService(options?: { now?: () => number; latencyMs?: number; forceOffline?: boolean })` : code `482916`, expiration 10 min, renvoi 30 s, latence 600 ms (0 en test).

## `Store` — `src/services/store.ts`

```ts
interface Store {
  getSession(): Promise<Session | null>;  setSession(s: Session): Promise<void>;
  getProfile(): Promise<LocalProfile | null>; setProfile(p: LocalProfile): Promise<void>;
  getThemeMode(): Promise<ThemeMode>;     setThemeMode(m: ThemeMode): Promise<void>;
}
```
Implémentation : `expo-secure-store`, clés `prise.session`, `prise.profile`, `prise.theme`. Entités : voir [data-model.md](../data-model.md).
