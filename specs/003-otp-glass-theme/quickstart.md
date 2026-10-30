# Quickstart — validation 003

## Prérequis

1. `.env` (non versionné) : `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. Console Supabase › Authentication › Providers › Email : activé. › Email Templates › « Magic Link » : le corps contient `{{ .Token }}` (le code à 6 chiffres), sinon l'e-mail ne contient qu'un lien.
3. `npx expo install expo-glass-effect react-native-url-polyfill`.
4. Liquid Glass : simulateur ou iPhone **iOS 26** ; development build (`npx expo run:ios`) — le module natif n'est pas garanti dans Expo Go.

## Gates

```bash
npx tsc --noEmit   # exit 0
npm test           # 100 %
```

Suites ajoutées : `supabaseAuth` (envoi, vérif, erreurs, expiré vs erroné, signOut), sélection mock/Supabase, `lens` (clamp, snap, stretch, transform), thème (listener Appearance + AppState, cycle Système/Sombre/Clair), `glassMode`, `CodeBoxes` (input couvrant, collage), audit « aucune clé dans le dépôt ».

## Scénarios manuels

| # | Étapes | Attendu |
|---|---|---|
| 1 | Seuil → e-mail réel → « Recevoir le code » | E-mail reçu < 30 s avec code à 6 chiffres |
| 2 | Toucher n'importe quelle case | Pavé numérique iOS immédiat |
| 3 | Suggestion iOS / coller le code | 6 cases remplies, Aujourd'hui |
| 4 | Code faux | Tremblement, cases vides, saisie active |
| 5 | Attendre 60 s | « Renvoyer » apparaît |
| 6 | Relancer | Aujourd'hui direct ; Se déconnecter ⇒ Seuil, session révoquée côté Supabase |
| 7 | Centre de contrôle : basculer Mode sombre (app ouverte) | Changement < 1 s partout |
| 8 | Basculer en arrière-plan puis revenir | Bon thème au retour |
| 9 | Profil › Thème : Système → Sombre → Clair → Système | Libellé et thème suivent ; Sombre forcé ignore iOS |
| 10 | iOS 26 : Dock, feuilles, molettes | Réfraction Liquid Glass visible |
| 11 | Glisser la lentille du Dock | Suit le doigt, s'étire, se soulève, se pose sur l'onglet le plus proche |
| 12 | Réduire la transparence | Surfaces opaques, texte lisible |
| 13 | Appareil iOS < 26 | Rendu identique à 002 |

## Configuration Supabase restante (console, hors code)

- Authentication › Email Templates › **Magic Link** : remplacer le lien par le code, p. ex. `<h2>{{ .Token }}</h2>` — sans cela l'e-mail ne contient qu'un lien et le Seuil reste bloqué.
- Authentication › Providers › Email : « Email OTP length » = 6 (défaut).
- Rate limits : « Email sent » ≥ 1 / 60 s par adresse (aligné sur « Renvoyer »).

## Écarts d'implémentation consignés

| Sujet | Prévu | Réalisé | Raison |
|---|---|---|---|
| D2 `GlassContainer` | capsule + lentille dans un `GlassContainer` | deux `GlassView` séparés (capsule `regular`, lentille `clear` interactive) | `GlassContainer` fusionne les formes de verre proches (prop `spacing`) ; la lentille, posée sur la capsule, serait absorbée et ne se verrait plus comme lentille. À réévaluer sur iOS 26. |
| D1 `absoluteFillObject` | `StyleSheet.absoluteFillObject` | `StyleSheet.absoluteFill` | l'API n'existe plus dans les types RN 0.88 ; style identique |
| Code faux vs expiré | distingués par le service | distingués côté app (`otp_expired` + délai depuis l'envoi ≥ 60 min) | GoTrue renvoie `otp_expired` dans les deux cas |
| Chargement du client Supabase | import direct | `require` paresseux, seulement si les identifiants existent | les tests et un build sans `.env` n'initialisent pas le client |
| Session longue | — | stockée par l'adaptateur SecureStore existant | `expo-secure-store` avertit au-delà de 2 048 octets ; à surveiller sur device |
