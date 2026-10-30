# Data Model — 001 Fondations, Splash et Seuil

Toutes les données sont locales à l'appareil (`expo-secure-store`, voir research R9).

## ThemePreference

| Champ | Type | Règle |
|---|---|---|
| `mode` | `'system' \| 'dark' \| 'light'` | Défaut `'system'` |

Clé : `prise.theme`. Lu au démarrage avant le premier rendu thémé.

## Theme (dérivé, non persisté)

| Champ | Type | Source |
|---|---|---|
| `scheme` | `'dark' \| 'light'` | `mode` sinon schéma système |
| palette | `Palette` | `dark` / `light` de `theme.ts` (DESIGN.md §1.4) |
| `glow` | `{ ambient, blob, splash }` | research R5 |
| `space`, `radius`, `type`, `motion` | constantes | DESIGN.md §1.4, §3, §4 |

## LocalProfile

| Champ | Type | Règle |
|---|---|---|
| `firstName` | `string` | 1–40 caractères, trim ; affiché tel quel dans « Bonjour, {prénom}. » |
| `createdAt` | ISO string | |

Clé : `prise.profile`. Écrit à la transition `listening → hello`.

## Session

| Champ | Type | Règle |
|---|---|---|
| `method` | `'biometric' \| 'email'` | |
| `email` | `string?` | Requis si `method = 'email'` |
| `token` | `string` | Opaque ; mock : `mock-<uuid>` |
| `createdAt` | ISO string | |

Clé : `prise.session`. Présence + `LocalProfile` présent ⇒ le Splash route vers `home` (FR-016, SC-008).

## OtpChallenge (mémoire du `MockAuthService`, non persisté)

| Champ | Type | Règle |
|---|---|---|
| `email` | `string` | Format `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` |
| `sentAt` | `number` (ms) | Renvoi autorisé si `now − sentAt ≥ 30 000` |
| `expiresAt` | `number` (ms) | `sentAt + 600 000` |
| `code` | `string` | 6 chiffres ; démo `482916` |

## SeuilStep — machine d'état

```text
welcome ──(2.7 s | tap)──▶ ask
ask ──(tap Onde, micro OK)──▶ listening
ask ──(tap Onde, micro refusé)──▶ ask[micDenied]   (légende « Autoriser le micro »)
listening ──(nom reconnu)──▶ hello                 (Succès, profil écrit)
listening ──(no-speech 6 s | app background)──▶ ask
hello ──(Face ID)──▶ biometric
biometric ──(succès)──▶ biometricOk ──(700 ms)──▶ DONE   (session écrite)
biometric ──(échec | annulé)──▶ hello              (Impact)
hello ──(Utiliser un e-mail)──▶ email
email ──(tap voile)──▶ hello
email ──(Recevoir le code, e-mail valide)──▶ code
email ──(offline)──▶ email[unavailable]
code ──(6 chiffres corrects)──▶ DONE               (Succès, session écrite)
code ──(code erroné)──▶ code[shake, cases vidées]  (Impact)
code ──(expiré)──▶ code[expired]                   (lien « Renvoyer »)
code ──(tap voile)──▶ hello
```

Si la biométrie est indisponible (`hasHardware && isEnrolled` faux), l'étape `hello` affiche « Utiliser un e-mail » en pilule primaire et masque Face ID.

## RootRoute — machine d'état

```text
boot ──(polices + stockage chargés)──▶ splash
splash ──(2.7 s | tap)──▶ seuil   si pas de session
splash ──(2.7 s | tap)──▶ home    si session
seuil ──(DONE)──▶ home
```
