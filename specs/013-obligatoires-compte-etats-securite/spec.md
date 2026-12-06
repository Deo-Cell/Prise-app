# Feature Specification: Critères obligatoires — compte, 5 états, sécurité, E2E

**Feature Branch**: `013-obligatoires-compte-etats-securite`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Valider les critères obligatoires du rendu final : (1) suppression complète du compte depuis le Profil (confirmation native irréversible, RPC `delete_own_account` en cascade, purge locale, retour au Seuil ; reset local en mode démo) ; (2) les 5 états Contenu / Chargement / Vide / Erreur / Hors-ligne sur Aujourd'hui, Atelier, Profil et la fin de Prise ; (3) proxy Groq serveur (Edge Function, clé côté serveur, utilisateur vérifié), preuve RLS à 2 comptes, `SECURITY.md` ; (4) parcours E2E Maestro et test Jest de bout en bout. ≤ 12 mots par écran."

**Sources de vérité** : DESIGN.md (verre, couleurs, typographie), constitution I–V ; 010 (données par compte, RLS, local d'abord), 012 (client Groq, `EXPO_PUBLIC_GROQ_BASE_URL`).

## Clarifications

### Session 2026-12-06

- Q: Budget de mots du Profil ? → A: le Profil est une feuille de verre « texte à la demande » (002 FR-022), déjà exemptée du plafond de 12 mots comme l'Atelier ; on y ajoute seulement « Supprimer le compte ». Aujourd'hui reste ≤ 12 mots, pastille « Hors ligne » comprise (10).
- Q: Le thème (Système / Sombre / Clair) est-il purgé à la suppression ? → A: non : c'est une préférence de l'appareil, pas une donnée du compte. Session, profil, données de pratique (`prise.*`, `prise.u.<uid>.*`) et `prise.uid` sont purgés.
- Q: Que signifie « Hors ligne » ? → A: la dernière synchronisation du compte a échoué (réseau ou service) ; des modifications restent en attente sur l'appareil. La pastille disparaît dès qu'une synchronisation réussit (nouvel essai automatique au retour au premier plan et périodiquement).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Supprimer son compte (Priority: P1)

Depuis le Profil, sous « Se déconnecter », l'utilisateur touche « Supprimer le compte ». Une confirmation native explique que l'action est définitive. S'il confirme, son compte et toutes ses données disparaissent du service et de l'appareil ; il revient au Seuil.

**Why this priority**: obligation légale (RGPD, App Store 5.1.1(v)) et critère obligatoire du rendu.

**Independent Test**: compte connecté avec des prises ; Supprimer → Confirmer ⇒ Seuil ; reconnexion avec le même e-mail ⇒ compte neuf, aucune prise ; sur l'appareil, aucune clé de session, profil ou pratique.

**Acceptance Scenarios**:

1. **Given** le Profil ouvert, **Then** « Supprimer le compte » apparaît sous « Se déconnecter », discret, en magenta.
2. **Given** un toucher sur « Supprimer le compte », **Then** une alerte native en français précise l'irréversibilité, avec « Annuler » et « Supprimer » (destructif).
3. **Given** « Annuler », **Then** rien n'est supprimé.
4. **Given** « Supprimer » avec un compte réel, **When** le service confirme, **Then** l'utilisateur et ses lignes (`user_stats`, `user_settings`, `atelier_progress`, `prises`) sont supprimés côté serveur, les clés locales sont purgées, la session fermée, et le Seuil s'affiche.
5. **Given** le mode démo (sans service), **Then** les données locales sont réinitialisées de la même manière puis retour au Seuil.
6. **Given** un échec (hors ligne, service), **Then** rien n'est purgé, une alerte « Suppression impossible » s'affiche, l'utilisateur reste connecté.

---

### User Story 2 - Toujours savoir où en sont ses données (Priority: P1)

Aucun écran de données n'affiche de fausses valeurs : pendant le premier chargement, des formes de verre discrètes ; sans prise, une carte « Aucune prise enregistrée » ; en cas d'erreur, « Chargement impossible » et « Réessayer » ; hors connexion, une pastille « Hors ligne » discrète qui disparaît dès que la synchronisation reprend.

**Why this priority**: critère obligatoire (5 états) ; évite les valeurs trompeuses (progression par défaut, sujet 1) au démarrage.

**Independent Test**: dépôt de pratique lent ⇒ squelettes ; vide ⇒ carte vide ; en erreur ⇒ « Réessayer » recharge ; synchronisation en échec ⇒ « Hors ligne », puis succès ⇒ pastille retirée.

**Acceptance Scenarios**:

1. **Given** Atelier, Aujourd'hui ou Profil avant la fin du premier chargement, **Then** des squelettes de verre remplacent les valeurs ; aucune progression ni réglage par défaut n'apparaît ; l'Onde d'Aujourd'hui ne lance rien.
2. **Given** une Mémoire vide, **Then** la section Mémoire affiche une carte de verre « Aucune prise enregistrée ».
3. **Given** une erreur de chargement sur Aujourd'hui, Atelier ou Profil, **Then** une carte « Chargement impossible » + « Réessayer » s'affiche ; « Réessayer » relance le chargement.
4. **Given** une erreur à la fin d'une Prise (analyse ou enregistrement), **Then** l'écran « Analyse impossible » propose « Réessayer » (sans doubler la prise en Mémoire) et « Fermer ».
5. **Given** une synchronisation en échec, **Then** une pastille « Hors ligne » apparaît dans l'en-tête d'Aujourd'hui et de l'Atelier ; **When** une synchronisation réussit, **Then** elle disparaît.
6. **Given** Aujourd'hui en ligne ou hors ligne, **Then** ≤ 12 mots visibles (sujet exclu).

---

### User Story 3 - Aucune clé secrète dans l'app, données cloisonnées (Priority: P1)

Le build de production n'embarque aucune clé Groq : l'app parle à une Edge Function qui vérifie l'utilisateur et détient la clé. Un script démontre qu'un compte B ne lit ni ne modifie les lignes d'un compte A. `SECURITY.md` documente la checklist.

**Why this priority**: critère sécurité obligatoire ; une clé `EXPO_PUBLIC_` est extractible du binaire.

**Independent Test**: `.env` sans `EXPO_PUBLIC_GROQ_API_KEY`, avec `EXPO_PUBLIC_GROQ_BASE_URL` = URL de la fonction ⇒ transcription et coach fonctionnent ; appel sans jeton ⇒ 401 ; `node scripts/verify-rls.mjs` ⇒ toutes les vérifications OK.

**Acceptance Scenarios**:

1. **Given** une requête sans jeton utilisateur valide, **Then** la fonction répond 401 sans contacter Groq.
2. **Given** un utilisateur connecté, **Then** `/audio/transcriptions` et `/chat/completions` sont relayés à Groq avec la clé serveur ; tout autre chemin ⇒ 404, autre méthode ⇒ 405 ; corps trop gros ⇒ 413 ; modèle non autorisé ⇒ 400.
3. **Given** l'app configurée avec la seule adresse du proxy, **Then** elle envoie le jeton de session de l'utilisateur (jamais de clé `gsk_`).
4. **Given** deux comptes A et B, **Then** sur les 4 tables, B ne lit aucune ligne de A, ses mises à jour et suppressions n'affectent rien, ses insertions au nom de A sont refusées ; les lignes de A restent intactes.
5. **Given** `SECURITY.md`, **Then** il couvre secrets, RLS par table, validation des entrées, SecureStore, proxy Groq, suppression de compte, test `noSecrets`.

---

### User Story 4 - Parcours de bout en bout vérifié (Priority: P2)

Un flux Maestro rejoue le parcours principal sur appareil ; un test Jest rejoue le même parcours et les états chargement / vide / erreur / hors-ligne, puis la suppression du compte.

**Why this priority**: critère E2E obligatoire ; protège le parcours contre les régressions.

**Independent Test**: `maestro test .maestro/parcours-principal.yaml` ; `npm test -- e2e`.

**Acceptance Scenarios**:

1. **Given** l'app lancée sans session, **When** le flux Maestro s'exécute, **Then** il passe Seuil (code démo) → Aujourd'hui → Prise → Terminer → Retour → Atelier → Profil.
2. **Given** `npm test`, **Then** le test E2E couvre ce parcours, les 4 états non nominaux et la suppression de compte.

### Edge Cases

- Suppression pendant une synchronisation en cours : la file est fermée avant la purge ; aucune écriture locale n'est recréée ensuite.
- Jeton expiré hors ligne au moment de supprimer : échec ⇒ rien n'est purgé.
- Erreur après analyse mais pendant l'enregistrement : « Réessayer » ne relance que l'étape manquante.
- Proxy sans session (utilisateur démo) : l'analyse retombe sur le repli existant (transcription système, démonstration).
- Script RLS sans identifiants : message clair et code de sortie 2, sans rien modifier.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le Profil MUST afficher « Supprimer le compte » sous « Se déconnecter », en magenta, plus discret (sans verre).
- **FR-002**: La confirmation MUST être une alerte native française : titre « Supprimer le compte ? », message « Vos prises et réglages seront effacés. Action irréversible. », boutons « Annuler » / « Supprimer » (destructif).
- **FR-003**: Une migration MUST définir `public.delete_own_account()` (`security definer`, `set search_path = public`), qui refuse un appel anonyme et supprime `auth.users` où `id = auth.uid()` ; exécution réservée au rôle `authenticated`.
- **FR-004**: Le service de comptes MUST exposer `deleteAccount()` : réel ⇒ RPC puis fermeture locale de session ; démo ⇒ succès local.
- **FR-005**: Après succès, l'app MUST purger session, profil, données de pratique de l'appareil et du compte (y compris en attente et horodatage de synchronisation) et `prise.uid`, puis afficher le Seuil. Échec ⇒ aucune purge, alerte « Suppression impossible ».
- **FR-006**: Atelier, Aujourd'hui et Profil MUST afficher un état de chargement (squelettes de verre, annoncés « Chargement ») tant que leurs données ne sont pas lues ; aucune valeur par défaut affichée.
- **FR-007**: L'Atelier MUST afficher « Aucune prise enregistrée » dans une carte de verre si la Mémoire est vide.
- **FR-008**: Une erreur de lecture MUST afficher « Chargement impossible » + « Réessayer » ; la fin de Prise en erreur MUST afficher « Analyse impossible » + « Réessayer » + « Fermer », sans enregistrer deux fois.
- **FR-009**: Le dépôt synchronisé MUST publier un statut hors ligne (dernière synchronisation échouée) ; les services MUST l'exposer, relancer la synchronisation au premier plan et toutes les 20 s tant qu'hors ligne.
- **FR-010**: Aujourd'hui et Atelier MUST afficher la pastille « Hors ligne » tant que le statut est hors ligne.
- **FR-011**: Une Edge Function `groq-coach` MUST relayer `POST …/audio/transcriptions` et `POST …/chat/completions` vers Groq avec `GROQ_API_KEY` serveur, après vérification de l'utilisateur (`Authorization`) ; limites : 25 Mo audio, 200 Ko JSON, modèles autorisés seulement.
- **FR-012**: Sans clé Groq et avec `EXPO_PUBLIC_GROQ_BASE_URL`, l'app MUST appeler le proxy avec le jeton de session Supabase.
- **FR-013**: `scripts/verify-rls.mjs` MUST prouver le cloisonnement A/B sur les 4 tables (lecture, mise à jour, suppression, insertion usurpée) et sortir en erreur au moindre manquement.
- **FR-014**: `SECURITY.md` MUST documenter la checklist sécurité remplie.
- **FR-015**: `.maestro/parcours-principal.yaml` et un test Jest E2E MUST couvrir le parcours principal, les états et la suppression.

### Key Entities

- **Statut de synchronisation** : hors ligne oui/non, abonnés, relance.
- **Résultat de suppression** : succès, ou échec (hors ligne / service).
- **Clés locales d'un compte** : session, profil, `prise.<domaine>`, `prise.u.<uid>.<domaine>`, `.dirty`, `.syncedAt`, `prise.uid`.

## Success Criteria *(mandatory)*

- **SC-001**: Après suppression confirmée, 0 ligne du compte côté serveur et 0 clé de compte sur l'appareil ; Seuil affiché en ≤ 3 s en ligne.
- **SC-002**: 0 valeur par défaut affichée avant le premier chargement sur les 3 écrans de données.
- **SC-003**: 100 % des erreurs de chargement mènent à un état « Réessayer » fonctionnel.
- **SC-004**: La pastille « Hors ligne » disparaît ≤ 20 s après le retour du réseau (ou dès le premier plan).
- **SC-005**: 0 clé `gsk_` dans un build configuré pour le proxy ; `noSecrets` vert.
- **SC-006**: Script RLS : 16 vérifications A/B (4 tables × 4 opérations) toutes OK.
- **SC-007**: Aujourd'hui ≤ 12 mots, hors ligne compris ; `npx tsc --noEmit` 0 erreur ; `npm test` vert.

## Assumptions

- Le thème reste sur l'appareil après suppression (préférence d'appareil).
- La RPC est appliquée par l'utilisateur (`supabase db push`) ; la fonction est déployée par `supabase functions deploy groq-coach` avec `supabase secrets set GROQ_API_KEY=…`.
- Le script RLS crée deux comptes jetables via la clé `service_role` fournie en variable d'environnement locale (jamais versionnée), ou utilise deux comptes à mot de passe fournis.
- Maestro s'exécute sur un build de développement en mode démo (code `482916`), le prénom par l'e-mail.
- `Projet-final-checklist.pdf` n'est pas dans le dépôt : les critères sont repris de la demande.
