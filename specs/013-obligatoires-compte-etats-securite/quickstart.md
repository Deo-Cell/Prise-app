# Quickstart — 013

## Vérifications automatiques
```sh
npx tsc --noEmit   # 0 erreur
npm test           # tout vert (dont e2e, groqProxy, deleteMigration)
```

## Serveur (une fois)
```sh
supabase db push                                   # applique 20261206000000_delete_account.sql
supabase secrets set GROQ_API_KEY=<clé>            # clé côté serveur uniquement
supabase functions deploy groq-coach
```
`.env` (non versionné) : retirer `EXPO_PUBLIC_GROQ_API_KEY`, ajouter `EXPO_PUBLIC_GROQ_BASE_URL=https://<projet>.supabase.co/functions/v1/groq-coach`, puis `npx expo start --clear`.

## Preuve RLS
```sh
SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/verify-rls.mjs
```
Attendu : 16 « OK », code 0. Variables passées en ligne de commande, jamais écrites dans un fichier versionné.

## Maestro
```sh
maestro test .maestro/parcours-principal.yaml
```

## Scénarios manuels
1. Profil → Supprimer le compte → Annuler ⇒ rien ; Supprimer ⇒ Seuil ; reconnexion ⇒ compte neuf.
2. Mode avion → modifier une molette ⇒ « Hors ligne » ; réseau rétabli ⇒ pastille retirée ≤ 20 s.
3. Atelier d'un compte neuf ⇒ « Aucune prise enregistrée ».
4. `curl -X POST <url>/chat/completions` sans jeton ⇒ 401.
