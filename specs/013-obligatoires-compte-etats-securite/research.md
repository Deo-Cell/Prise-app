# Research — 013

## R1 — Suppression du compte
- **Decision**: RPC SQL `security definer` supprimant `auth.users where id = auth.uid()` ; `revoke execute … from public, anon` ; `grant … to authenticated`. Les 4 tables ont `on delete cascade` (010). Client : `supabase.rpc('delete_own_account')`, puis `auth.signOut({ scope: 'local' })` (le jeton n'a plus d'utilisateur côté serveur).
- **Rationale**: aucune clé `service_role` dans l'app ; une seule requête ; cascade garantie par les clés étrangères.
- **Alternatives**: Edge Function avec `service_role` + `auth.admin.deleteUser` — plus de surface et un déploiement de plus ; suppression ligne par ligne — laisse l'utilisateur Auth.

## R2 — Purge locale
- **Decision**: SecureStore n'énumère pas ses clés ⇒ purge par clés connues : `prise.session`, `prise.profile`, `prise.<domaine>` (7), `prise.u.<uid>.<domaine>` (7) + `.dirty` + `.syncedAt`, `prise.uid`. Ordre : RPC ⇒ `practice.reset()` (uid encore connu) ⇒ `auth.signOut` ⇒ `store.clearAccount()` ⇒ Seuil. Le dépôt synchronisé est fermé (`closed`) avant la purge : aucune passe en cours ne réécrit.
- **Alternatives**: vider tout SecureStore — impossible sans liste de clés.

## R3 — Chargement / Erreur
- **Decision**: hook `useLoad(fn, deps)` ⇒ `{ status: 'loading' | 'error' | 'ready', data, reload }` ; relance au focus sans repasser par « loading » si des données existent (pas de clignotement). Squelettes = `Glass` aux dimensions réelles (stations, défis, molettes, tuiles), opacité pulsée 0,5 ↔ 1 (Reanimated), fixe si « Réduire les animations ».
- **Alternatives**: `ActivityIndicator` seul — moins fidèle au verre ; Suspense — pas de besoin de streaming.

## R4 — Hors ligne
- **Decision**: `SyncStatus` (`isOffline`, `subscribe`, `report(ok)`, `retry`) ; `SupabasePracticeRepository.run` rapporte `ok` ou échec à chaque passe ; `useOffline(status)` via `useSyncExternalStore`, relance au premier plan et toutes les 20 s tant qu'hors ligne. Mode démo : statut toujours en ligne.

## R5 — Proxy Groq
- **Decision**: `createGroqProxy({ groqKey, verifyUser, fetch })` : `OPTIONS` ⇒ CORS ; `POST` seulement ; suffixe `/audio/transcriptions` ou `/chat/completions` ; utilisateur vérifié par `GET {SUPABASE_URL}/auth/v1/user` (en-têtes `Authorization` + `apikey`) ; audio : `formData()`, fichier ≤ 25 Mo, modèle `whisper-large-v3-turbo` ; chat : JSON ≤ 200 Ko, modèle `openai/gpt-oss-120b`, `messages` tableau. Corps relayé avec `Authorization: Bearer GROQ_API_KEY`, réponse Groq renvoyée telle quelle. `verify_jwt` reste actif au niveau de la passerelle.
- **Client**: `createGroqClient({ headers })` — fonction asynchrone d'en-têtes ; `loadGroq(env, sessionToken)` : clé ⇒ direct ; sinon adresse de base + jeton de session ⇒ proxy.

## R6 — Preuve RLS
- **Decision**: `scripts/verify-rls.mjs` (Node ≥ 20, `@supabase/supabase-js`) ; comptes jetables créés via `SUPABASE_SERVICE_ROLE_KEY` (variable locale) ou comptes à mot de passe `RLS_A_*` / `RLS_B_*`. 16 vérifications ; nettoyage par `delete_own_account` (prouve aussi la cascade). Sans identifiants ⇒ sortie 2.
- **Test statique**: Jest lit les migrations : RLS + politique « own rows » sur les 4 tables, cascade, RPC `security definer` / `search_path` / droits.

## R7 — E2E
- **Decision**: Maestro (`appId: com.deo55.eloquence-app`), sélecteurs par `id` (testID ⇒ `accessibilityIdentifier`) et libellés d'accessibilité ; Seuil par e-mail + code démo. Jest : `RootRouter` complet avec services en mémoire.

## R8 — Budget de mots
- Aujourd'hui : 8 + 2 (« Hors ligne ») = 10 ; erreur : marque, onglets, « Chargement impossible », « Réessayer » = 6 (+2 hors ligne). Textes dans `STATE_COPY`.
