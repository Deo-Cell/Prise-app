# Sécurité — Prise (Éloquence Atelier)

Checklist du rendu final, remplie pour la version 013. Chaque ligne renvoie à sa preuve dans le dépôt.

## 1. Secrets

| Point | État | Preuve |
|---|---|---|
| Aucune clé dans le code versionné (Supabase, JWT, Groq `gsk_…`) | ✅ | `__tests__/noSecrets.test.ts` scanne tous les fichiers suivis (`ts`, `tsx`, `js`, `mjs`, `json`, `md`, `yaml`, `sql`, `toml`) |
| `.env` ignoré par git, jamais commité | ✅ | `.gitignore` (`.env`, `.env*.local`) ; test « .env est ignoré par git » |
| `.env.example` sans valeur réelle | ✅ | placeholders `your-project`, `your-anon-key`, clé Groq vide |
| Clé Groq absente du build de production | ✅ | Edge Function `supabase/functions/groq-coach` ; l'app n'a que `EXPO_PUBLIC_GROQ_BASE_URL` |
| Clé `service_role` jamais dans l'app | ✅ | suppression de compte par RPC `security definer` ; la clé n'est utilisée que par `scripts/verify-rls.mjs`, en variable d'environnement locale |
| Variables `EXPO_PUBLIC_*` = publiques par nature | ✅ | seules l'URL Supabase, la clé anon (protégée par RLS) et l'adresse du proxy sont exposées |
| Compte de démonstration (`oliver@exemple.com`, code dans le README) | ⚠️ public par conception | données fictives uniquement, isolé par la RLS ; suppression refusée par `delete_own_account` (migration `20261208020000_protect_demo_account.sql`) |

## 2. Base de données — RLS par table

| Table | RLS | Politique | Suppression du compte |
|---|---|---|---|
| `user_stats` | activée | « own rows » : `auth.uid() = user_id` en lecture et écriture, rôle `authenticated` | `on delete cascade` |
| `user_settings` | activée | idem | `on delete cascade` |
| `atelier_progress` | activée | idem | `on delete cascade` |
| `prises` | activée | idem | `on delete cascade` |

- Migrations : `supabase/migrations/20261030000000_practice.sql`, `20261206000000_delete_account.sql`, `20261208000000_table_grants.sql` (droits de table du rôle `authenticated` : sans eux, même la RLS ne s'applique pas ; `anon` n'a aucun droit).
- Preuve statique : `__tests__/deleteMigration.test.ts` (RLS, politique, cascade, droits de la RPC).
- Preuve dynamique à deux comptes : `scripts/verify-rls.mjs` — 16 vérifications (4 tables × lecture, mise à jour, suppression, insertion usurpée) ; B ne voit ni ne modifie rien de A. Exécutée le 2026-12-08 sur le projet en ligne : 16/16 OK.
  ```sh
  SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/verify-rls.mjs
  ```

## 3. Suppression du compte

- Profil → « Supprimer le compte » → alerte native « Action irréversible ».
- Serveur : `public.delete_own_account()` — `security definer`, `set search_path = public`, refuse `auth.uid()` nul, supprime uniquement `auth.users` de l'appelant ; `execute` révoqué pour `public` et `anon`, accordé à `authenticated`.
- Appareil : purge de la session, du profil, des données de pratique (appareil et copie du compte, file d'attente, horodatage) et de `prise.uid` ; le thème reste (préférence d'appareil).
- Échec réseau ⇒ rien n'est purgé, l'utilisateur reste connecté et est prévenu.
- Tests : `__tests__/deleteAccount.test.ts`, `__tests__/e2e.test.tsx`.

## 4. Proxy Groq (Edge Function `groq-coach`)

| Contrôle | Réponse |
|---|---|
| `Authorization` absent ou utilisateur inconnu (`/auth/v1/user`) | 401, Groq jamais contacté |
| Méthode autre que `POST` / chemin inconnu | 405 / 404 |
| Modèle hors liste (`whisper-large-v3-turbo`, `openai/gpt-oss-120b`), JSON invalide, fichier absent, `stream` | 400 |
| Audio > 25 Mo, JSON > 200 Ko | 413 |
| Clé serveur absente | 500 |
| Groq injoignable | 502 |

- Le jeton de l'utilisateur n'est jamais transmis à Groq ; seule `GROQ_API_KEY` (secret Supabase) l'est.
- `verify_jwt` reste actif sur la passerelle Supabase.
- Tests : `__tests__/groqProxy.test.ts` ; client en mode proxy : `__tests__/groq.test.ts`.
- Déploiement : `supabase secrets set GROQ_API_KEY=…` puis `supabase functions deploy groq-coach`.

## 5. Validation des entrées

- E-mail validé avant tout appel (`src/features/seuil/email.ts`), code à 6 chiffres.
- Prénom rogné et borné à 40 caractères (`normalizeFirstName`).
- Données relues du stockage validées (`isPastPrise`, `isProfileStats`, `isAtelierProgress`, réglages bornés) ; valeur invalide ⇒ valeur par défaut.
- Contraintes SQL : `score` 0–100, `level` 1–5, `duration_sec` ∈ {60, 120, 180}, compteurs ≥ 0.
- Réponse du coach IA bornée et validée (`parseCoach`) ; JSON invalide ⇒ résultat local.

## 6. Stockage sur l'appareil

- Session, profil, données de pratique et session Supabase dans `expo-secure-store` (Keychain iOS / Keystore Android), jamais dans AsyncStorage.
- Verrou Face ID facultatif à l'ouverture (`expo-local-authentication`).
- Enregistrements audio : fichiers temporaires de l'app, jamais envoyés ailleurs qu'à la transcription.

## 7. Vérifications avant chaque push

```sh
npx tsc --noEmit                   # 0 erreur
npm test                           # dont noSecrets, groqProxy, deleteMigration
git diff --cached | grep -E 'gsk_|eyJ|supabase\.co' # rien
```

## Signaler une vulnérabilité

Ouvrir une issue privée (GitHub Security Advisories) sur le dépôt ; ne pas publier de détails exploitables.
