# Contracts — 013

## AuthService
```ts
deleteAccount(): Promise<DeleteResult>
```
- Mock : succès immédiat (réinitialise le défi en cours).
- Supabase : `rpc('delete_own_account')` ; erreur réseau ⇒ `offline` ; autre erreur ⇒ `failed` ; succès ⇒ `auth.signOut({ scope: 'local' })` (erreur ignorée) ⇒ `{ ok: true }`.

## Store
`clearAccount(): Promise<void>` — supprime session et profil, garde le thème.

## PracticeRepository
`reset(): Promise<void>` — local : supprime les 7 clés du préfixe ; synchronisé : ferme la file, attend la passe en cours, supprime 7 clés + `.dirty` + `.syncedAt` ; session : compte courant + appareil + `prise.uid`.

## SessionActions
`deleteAccount(): Promise<DeleteResult>` — succès ⇒ purge puis Seuil.

## Proxy `groq-coach`
| Requête | Réponse |
|---|---|
| `OPTIONS *` | 204 + CORS |
| méthode ≠ POST | 405 |
| chemin inconnu | 404 |
| `Authorization` absent / utilisateur invalide | 401 |
| corps > limite | 413 |
| modèle non autorisé, JSON invalide, fichier absent | 400 |
| `GROQ_API_KEY` absente | 500 |
| sinon | statut et corps de Groq |

## UI
| testID | Écran | Sens |
|---|---|---|
| `atelier-loading`, `today-loading`, `profile-loading` | squelettes | chargement |
| `memory-empty` | Atelier | « Aucune prise enregistrée » |
| `load-error` | Aujourd'hui, Atelier, Profil | « Chargement impossible » + « Réessayer » |
| `prise-error` | Prise | « Analyse impossible » + « Réessayer » + « Fermer » |
| `offline` | Aujourd'hui, Atelier | « Hors ligne » |
| bouton « Supprimer le compte » | Profil | alerte native |
