# Contrats — 010

## PracticeRepository (inchangé, `src/services/practice.ts`)
Toutes les implémentations (local, synchronisée, de session) respectent ce contrat ; les écrans ne connaissent que lui.

## createLocalPractice({ prefix = 'prise', seed = DEMO_SEED }) → PracticeRepository
- `markDone(d)` applique `recordDay` ; `addHistory(p)` attribue `id` si absent, ajoute en tête (30 max) et applique `addSpoken(p.durationSec)`.
- `localPractice = createLocalPractice()` : clés et comportement démo identiques à 002–009.

## PracticeRemote (`src/services/practiceRemote.ts`)
```ts
type RemoteSnapshot = { stats: ProfileStats | null; settings: { settings; prefs } | null; atelier: AtelierProgress | null; history: PastPrise[] };
interface PracticeRemote {
  pull(uid): Promise<RemoteSnapshot>;           // rejette si le service échoue
  pushStats(uid, s): Promise<void>;
  pushSettings(uid, settings, prefs): Promise<void>;
  pushAtelier(uid, a): Promise<void>;
  pushHistory(uid, prises): Promise<void>;      // upsert on conflict id ; prises sans id ignorées
}
supabaseRemote(client: SupabaseClient): PracticeRemote
```
Lignes illisibles ⇒ `null` / ignorées (validation dans `practiceRows.ts`).

## SupabasePracticeRepository (`src/services/syncedPractice.ts`)
```ts
new SupabasePracticeRepository({ uid, remote, device, timeoutMs = 5000, today? }) implements PracticeRepository + sync(), ready()
```
- Lectures : `await ready()` puis copie locale.
- Écritures : domaine en attente → copie locale → `sync()` non attendu.
- `getTopic/setTopic/getPrepSeen/setPrepSeen` → `device` (FR-006).
- `sync()` sérialisé ; ne rejette jamais.

## createSessionPractice({ local, getUserId, forUser }) → PracticeRepository
Chaque méthode : `uid = await getUserId()` (erreur ⇒ null) ; `uid ? forUser(uid) (mémorisé) : local`.

## supabaseUserId(auth, store = SecureStore) → () => Promise<string | null>
Session ⇒ uid (mémorisé dans `prise.uid`) ; erreur ⇒ dernier uid connu ; pas de session sans erreur ⇒ null (uid oublié).
