# Data Model — 003

## Session (existante, 001)

| Champ | Changement |
|---|---|
| `method: 'email'` | désormais émise par Supabase (`token` = `access_token`) ; la session complète Supabase est persistée par le client (adaptateur SecureStore de `supabase.ts`) |

## OtpChallenge (mémoire du Seuil)

| Champ | Type | Règle |
|---|---|---|
| `sentAt` | ms | posé à chaque envoi réussi |
| `resendAfterMs` | ms | renvoyé par le service (Supabase 60 000, mock 60 000) — « Renvoyer » visible si `now − sentAt ≥ resendAfterMs` |
| `expiryMs` | ms | Supabase 3 600 000, mock 600 000 ; `otp_expired` avant ce délai ⇒ code erroné, après ⇒ expiré |

## ThemeMode (existant)

`'system' | 'dark' | 'light'`, défaut `'system'` ; cycle Profil `system → dark → light → system`. Valeurs déjà stockées conservées.

## GlassMode (dérivé, non persisté)

`'native' | 'recipe' | 'opaque'` — voir research R4. Réévalué quand « Réduire la transparence » change.

## DockLens (état d'animation)

| Valeur | Domaine | Règle |
|---|---|---|
| `x` | `[0, tabW]` | position de la lentille |
| `stretch` | `[0, 0.25]` | `min(0.25, |vx| / 4000)` ; 0 si Reduce Motion |
| `lift` | `[0, 1]` | 1 pendant le glissé |
| `hover` | `0 | 1` | `round(x / tabW)` |
