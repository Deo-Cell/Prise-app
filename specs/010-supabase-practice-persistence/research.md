# Research — 010 Persistance de la pratique (Supabase)

## R1 — Local d'abord, synchronisation ensuite
- **Decision** : `SupabasePracticeRepository`  lit toujours une copie locale par compte (SecureStore, préfixe `prise.u.<uid>`) ; chaque écriture va d'abord dans cette copie, marque son domaine « en attente » (persisté), puis déclenche une synchronisation non attendue. La synchronisation pousse les domaines en attente puis tire l'état distant des domaines non en attente.
- **Rationale** : FR-007/FR-009, SC-002/SC-003 — aucun écran n'attend le réseau ; la fin de Prise (`await addHistory`) ne retarde pas le Retour.
- **Alternatives** : écriture distante attendue (bloque le Retour hors ligne) ; file d'opérations rejouées (plus complexe ; ici chaque domaine est un état complet, donc un upsert idempotent de l'état courant suffit).

## R2 — Première lecture sur un appareil vierge
- **Decision** : `ready()` mémorisé : si la copie a déjà été synchronisée (`syncedAt`), réponse immédiate et synchronisation en arrière-plan ; sinon attente de la synchronisation, bornée à 5 s (FR-008).
- **Alternatives** : toujours lire la copie (un appareil neuf afficherait un compte vide jusqu'au focus suivant).

## R3 — Concurrence écriture / tirage
- **Decision** : toutes les mutations de la copie (écritures utilisateur et tirage distant) passent par une file série ; une écriture utilisateur marque son domaine en attente avant d'écrire ; le tirage ignore un domaine en attente (FR-010).
- **Rationale** : évite qu'un tirage lent écrase une modification faite pendant la synchronisation.

## R4 — Sélection du dépôt
- **Decision** : `createSessionPractice({ local, getUserId, forUser })` : chaque appel résout l'utilisateur courant ; connecté ⇒ dépôt synchronisé de ce compte (mémorisé par uid), sinon `localPractice`. Injecté dans `ServicesProvider` seulement si Supabase est configuré ; sinon `localPractice` comme avant (SC-005).
- **Rationale** : bascule transparente à la connexion / déconnexion sans recréer le contexte des services (FR-002) ; isolation par compte (SC-006).
- **getUserId** : `supabase.auth.getSession()` (lecture du stockage, sans réseau si le jeton est valide). En cas d'erreur (jeton expiré hors ligne), dernier uid connu (mémorisé dans SecureStore) ; session absente sans erreur ⇒ déconnecté (uid oublié).

## R5 — Schéma distant
- **Decision** : 4 tables, une ligne par utilisateur sauf `prises` : `user_stats`, `user_settings` (réglages + préférences), `atelier_progress` (jsonb `done`, `unlocked text[]`, `selected`), `prises` (id uuid fourni par l'appareil, upsert `on conflict (id)`). RLS : `auth.uid() = user_id` en lecture et écriture. Livré en migration SQL `supabase/migrations/`.
- **Alternatives** : une ligne par station (6 upserts par changement, sans atomicité) ; une seule table jsonb (perd le typage et les requêtes Mémoire).
- Les types pré-existants de `supabase.ts` (`Profile`, `Speech`, `StationProgress`) décrivent une analyse vocale future ; non utilisés ici, laissés tels quels.

## R6 — Identifiant de prise
- **Decision** : `newId()` UUID v4 généré sur l'appareil (`Math.random`, pas de module natif supplémentaire), attribué par `addHistory` si absent et conservé dans la copie (FR-011).

## R7 — Statistiques
- **Decision** : fonctions pures `recordDay(stats, date)` (jours faits + série : +1 si veille faite, 1 sinon, inchangée si déjà fait) et `addSpoken(stats, sec)` (minutes analysées += sec / 60, fractionnaires) ; `formatAnalysed` arrondit à la minute inférieure. Utilisées par le dépôt local (mode démo compris) et donc par la copie du compte. Évolution des tics non recalculée.

## R8 — Graine du compte neuf
- **Decision** : `FRESH_SEED` : statistiques à zéro (tics `null`), Mémoire vide, `FRESH_PROGRESS` (Souffle seule débloquée et sélectionnée, 0 défi). Le mode démo garde `DEMO_SEED` (valeurs du prototype).

## R9 — Fin de prise
- **Decision** : conservée dans `PriseRoute` avant `replace('Retour')` (008 FR-018), payload enrichi `{ durationSec: round(spokenSec), tics }`. Déplacer sur le Retour doublerait l'enregistrement avec « Reprendre ».
