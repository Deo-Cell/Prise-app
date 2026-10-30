# Feature Specification: Persistance de la pratique dans le compte (Supabase)

**Feature Branch**: `010-supabase-practice-persistence`

**Created**: 2026-10-30

**Status**: Draft

**Input**: User description: "Brancher la persistance des données de pratique à Supabase (FR-005, FR-016, FR-018) via le contrat PracticeRepository : statistiques (série, minutes analysées, évolution des tics, jours faits), prises terminées (Mémoire), progression de l'Atelier, préférences et réglages ; repli transparent sur le stockage local si le service n'est pas configuré ou l'utilisateur pas connecté ; cache local pour une lecture instantanée au démarrage ; injection dans le fournisseur de services ; la fin d'une prise réelle met à jour Sceau et Mémoire."

**Sources de vérité** : 002 FR-005 / FR-016 (point d'extension du stockage de pratique, valeurs du prototype), 007 FR-010 / FR-011 (progression Atelier persistée), 008 FR-018 (fin de prise : Mémoire, jour fait, défi coché) ; constitution I–V.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Retrouver sa pratique sur tout appareil (Priority: P1)

Une utilisatrice connectée par e-mail termine des prises, coche des défis, règle sa durée et son niveau. Elle installe l'app sur un autre téléphone, se connecte avec le même e-mail : sa série, ses minutes, ses jours faits, sa Mémoire, sa progression d'Atelier et ses réglages sont là.

**Why this priority**: c'est la raison d'être d'un compte — la progression ne doit plus dépendre d'un seul téléphone.

**Independent Test**: sur un appareil A, terminer une prise et cocher un défi ; sur un appareil B vierge, se connecter au même compte : Mémoire, Sceau du jour, défi coché et réglages identiques.

**Acceptance Scenarios**:

1. **Given** un compte avec des données enregistrées, **When** l'utilisateur se connecte sur un appareil vierge, **Then** Aujourd'hui, Atelier et Profil affichent les données du compte dès leur première apparition (attente bornée à 5 s).
2. **Given** un utilisateur connecté, **When** il modifie durée, niveau, coach haptique ou verrou Face ID, **Then** la valeur est enregistrée dans son compte et retrouvée à la reconnexion.
3. **Given** un utilisateur connecté, **When** il sélectionne une station ou termine un défi, **Then** la progression de l'Atelier est enregistrée dans son compte.
4. **Given** un compte neuf (aucune donnée), **When** l'utilisateur arrive dans l'app, **Then** il part d'un état vierge : série 0, 0 min, pas de Mémoire, aucun jour fait, Atelier au début du parcours — aucune valeur de démonstration n'est écrite dans son compte.
5. **Given** deux comptes successifs sur le même appareil, **When** le second se connecte, **Then** il ne voit jamais les données du premier.

---

### User Story 2 - La fin d'une prise met tout à jour (Priority: P1)

L'utilisateur termine une prise (« Terminer » ou fin de durée). Au retour sur Aujourd'hui, le Sceau est fermé ; sur Atelier, la prise est en tête de Mémoire ; dans le Profil, la série et les minutes ont progressé.

**Why this priority**: sans cela, la pratique réelle ne laisse aucune trace — le Sceau et la Mémoire resteraient figés.

**Independent Test**: terminer une prise de 12 s : Sceau à 100 %, nouvelle carte Mémoire « Aujourd’hui » avec le score du Retour, minutes analysées augmentées, série augmentée d'un jour si hier était fait.

**Acceptance Scenarios**:

1. **Given** une prise terminée, **When** le Retour s'affiche, **Then** la prise est déjà enregistrée (date, sujet, score, durée parlée, tics, graine d'onde) et le jour est marqué fait.
2. **Given** le premier jour fait de la journée et la veille faite, **When** la prise est enregistrée, **Then** la série augmente de 1 ; si la veille n'était pas faite, la série repart à 1 ; une seconde prise le même jour ne change pas la série.
3. **Given** une prise de durée parlée d secondes, **When** elle est enregistrée, **Then** les minutes analysées augmentent de d / 60.
4. **Given** une prise terminée, **When** l'utilisateur revient sur Aujourd'hui puis Atelier, **Then** Sceau et Mémoire sont à jour sans relancer l'app.
5. **Given** une prise abandonnée (non terminée), **When** l'utilisateur revient, **Then** rien n'est enregistré.

---

### User Story 3 - Pratiquer hors ligne, sans attente (Priority: P2)

Dans le métro sans réseau, l'utilisateur ouvre l'app : tout s'affiche instantanément depuis l'appareil. Il termine une prise : le Retour s'affiche sans attendre le réseau. De retour en ligne, la prise rejoint son compte.

**Why this priority**: la pratique quotidienne ne doit jamais être bloquée par le réseau ; secondaire à la synchronisation elle-même.

**Independent Test**: mode avion, terminer une prise : Retour immédiat, Sceau fermé ; réactiver le réseau et relancer l'app : la prise apparaît sur un second appareil.

**Acceptance Scenarios**:

1. **Given** un appareil déjà synchronisé, **When** l'app démarre (avec ou sans réseau), **Then** les écrans lisent les données de l'appareil sans attendre le réseau.
2. **Given** pas de réseau, **When** l'utilisateur termine une prise ou change un réglage, **Then** l'écran suivant s'affiche sans délai réseau et la modification est conservée sur l'appareil.
3. **Given** des modifications faites hors ligne, **When** le réseau revient et l'app relance une synchronisation (démarrage ou modification suivante), **Then** elles sont envoyées au compte sans doublon.
4. **Given** le service de comptes non configuré (démo) ou aucun utilisateur connecté au service, **When** l'app est utilisée, **Then** elle fonctionne exactement comme avant cette fonctionnalité (stockage sur l'appareil, valeurs du prototype).

### Edge Cases

- Prise enregistrée deux fois (nouvelle tentative d'envoi après une coupure) : une seule entrée dans le compte.
- Données distantes illisibles ou incomplètes : valeurs par défaut du domaine concerné, pas de plantage.
- Modification locale non encore envoyée et données distantes plus anciennes : la modification locale l'emporte et part au prochain envoi.
- Déconnexion : l'app revient au stockage de l'appareil hors compte ; les données du compte restent en cache local, rangées à part par compte.
- Session expirée sans réseau : les données en cache restent lisibles ; l'envoi reprend après rafraîchissement de la session.
- Plus de 30 prises : la Mémoire de l'appareil garde les 30 plus récentes ; le compte les garde toutes.
- Changement de jour pendant l'app ouverte : le jour fait correspond à la date locale de fin de prise.

## Requirements *(mandatory)*

### Functional Requirements

**Sélection du stockage (US1, US3)**
- **FR-001**: Quand le service de comptes est configuré ET qu'un utilisateur y est connecté, les données de pratique MUST être celles de son compte ; sinon elles MUST rester sur l'appareil, comme avant (002 FR-016, valeurs du prototype).
- **FR-002**: Le basculement entre stockage du compte et stockage de l'appareil MUST être transparent pour les écrans : aucun écran ne change de comportement ni de texte.

**Données du compte (US1)**
- **FR-003**: Le compte MUST conserver : statistiques (série en jours, minutes analysées, évolution des tics, jours faits), prises terminées (date, sujet, score, durée parlée, tics, graine d'onde), progression de l'Atelier (défis faits par station, stations débloquées, station sélectionnée), réglages (durée par défaut, niveau) et préférences (coach haptique, verrou Face ID).
- **FR-004**: Les données d'un compte MUST n'être lisibles et modifiables que par ce compte.
- **FR-005**: Un compte neuf MUST démarrer vierge : série 0, 0 min, évolution des tics inconnue (« — »), aucun jour fait, Mémoire vide, Atelier avec la seule première station (Souffle) débloquée et sélectionnée, 0 défi fait ; réglages et préférences par défaut (2:00, niveau 3, coach activé, Face ID désactivé).
- **FR-006**: Le sujet du jour et l'état « Méthode PREP déjà vue » MUST rester propres à l'appareil.

**Cache et hors-ligne (US3)**
- **FR-007**: Les données du compte MUST être copiées sur l'appareil, rangées par compte ; les lectures MUST servir cette copie sans attendre le réseau.
- **FR-008**: Sur un appareil sans copie pour ce compte, la première lecture MUST attendre la récupération des données du compte au plus 5 s, puis servir l'état disponible.
- **FR-009**: Toute modification MUST être écrite d'abord sur l'appareil puis envoyée au compte sans bloquer l'écran ; en cas d'échec, elle MUST être conservée et renvoyée à la synchronisation suivante (démarrage de l'app ou modification suivante).
- **FR-010**: Une synchronisation MUST envoyer d'abord les modifications en attente puis récupérer l'état du compte ; une modification en attente n'est jamais écrasée par l'état distant.
- **FR-011**: Le renvoi d'une prise MUST être idempotent : chaque prise porte un identifiant unique créé sur l'appareil.

**Fin de prise (US2)**
- **FR-012**: Une prise terminée MUST être enregistrée avant l'affichage du Retour : entrée de Mémoire (date locale, sujet, score, durée parlée, tics, graine), jour marqué fait, défi en cours coché le cas échéant (008 FR-018).
- **FR-013**: Marquer un jour fait MUST mettre à jour la série : +1 si la veille est faite, 1 sinon, inchangée si le jour l'était déjà.
- **FR-014**: Enregistrer une prise MUST ajouter sa durée parlée aux minutes analysées.
- **FR-015**: Les écrans Aujourd'hui (Sceau), Atelier (Mémoire, progression) et Profil MUST refléter la prise dès leur réapparition.

**Transverses**
- **FR-016**: Aucun identifiant ni clé du service ne MUST figurer dans les fichiers versionnés (001 SC-004).
- **FR-017**: Aucun texte visible n'est ajouté ; la règle des 12 mots reste respectée.

### Key Entities

- **Statistiques de pratique** : série (jours), minutes analysées, évolution des tics (% ou inconnue), jours faits (dates locales).
- **Prise terminée** : identifiant unique, date locale, sujet, score 0–100, durée parlée (s), nombre de tics, graine d'onde.
- **Progression Atelier** : défis faits par station (6), stations débloquées, station sélectionnée.
- **Réglages** : durée par défaut (1:00, 2:00, 3:00), niveau 1–5. **Préférences** : coach haptique, verrou Face ID.
- **Copie locale du compte** : les entités ci-dessus par compte, plus les domaines en attente d'envoi et la date de dernière synchronisation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Après connexion sur un second appareil, 100 % des données (statistiques, 30 dernières prises, Atelier, réglages, préférences) sont identiques à celles du premier.
- **SC-002**: Sur un appareil déjà synchronisé, les écrans affichent leurs données sans aucune attente réseau, réseau coupé compris.
- **SC-003**: Le Retour d'une prise s'affiche sans délai réseau supplémentaire, en ligne comme hors ligne.
- **SC-004**: 100 % des prises terminées hors ligne rejoignent le compte à la synchronisation suivante, sans doublon.
- **SC-005**: En mode démonstration (service non configuré), 100 % des scénarios automatisés 001–009 restent verts sans modification de comportement.
- **SC-006**: Aucun compte ne voit les données d'un autre compte, ni sur le service ni sur un appareil partagé.

## Assumptions

- « Prise validée » = prise terminée (« Terminer » ou fin de durée) : l'enregistrement est déjà déclenché à la fin de la Prise, juste avant l'affichage du Retour (008 FR-018) ; il est conservé à cet endroit et enrichi (durée, tics, identifiant) plutôt que déplacé sur le Retour, pour que « Reprendre » et « → » n'enregistrent rien en double.
- Le service de comptes est celui déjà utilisé pour le code e-mail (003) ; l'utilisateur connecté est celui de cette session.
- L'évolution des tics reste une valeur enregistrée, non recalculée (le calcul attend une vraie analyse vocale) ; pour un compte neuf elle est inconnue (« — »).
- Synchronisation au démarrage et après chaque modification ; pas de synchronisation en temps réel entre deux appareils ouverts simultanément.
- Les tables et règles d'accès du service sont livrées sous forme de script de migration à appliquer sur le projet du service.
- En mode démonstration, les valeurs du prototype restent semées sur l'appareil (002 FR-016, 007).
