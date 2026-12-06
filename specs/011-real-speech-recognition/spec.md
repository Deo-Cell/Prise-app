# Feature Specification: Reconnaissance vocale réelle (prénom du Seuil, analyse de la Prise)

**Feature Branch**: `011-real-speech-recognition`

**Created**: 2026-10-30

**Status**: Draft

**Input**: User description: "Remplacer les simulations par la vraie transcription vocale : prénom réel prononcé au Seuil (« Déogratias », « Je m'appelle Déogratias ») enregistré au profil, avec repli propre (silence, annulation, permission refusée) ; transcription réelle de l'enregistrement de la Prise, horodatage par mot, détection des vrais tics (« euh », « du coup », « en fait », « genre », « voilà »…), Partition remplie des vrais mots, de leur énergie, des vrais repères de tics et du score réel ; analyse de démonstration conservée en repli quand le micro ou le moteur n'est pas disponible ; services injectés dans le fournisseur de services."

**Sources de vérité** : DESIGN.md §5.3 (Partition), §7 (Seuil, Onde) ; 001 (Seuil : prénom par la voix), 008 (Prise / Retour, règles de score et de déclic), 009 (densité de la Partition) ; constitution I–V.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Dire son vrai prénom au Seuil (Priority: P1)

Au Seuil, « Quel est votre prénom ? ». L'utilisateur touche l'Onde, dit « Je m'appelle Déogratias ». L'Onde suit sa voix ; dès qu'il se tait, l'écran affiche « Bonjour, Déogratias. » et ce prénom devient celui du profil (initiale du Sceau, salutations).

**Why this priority**: c'est la première interaction de l'app ; un prénom de démonstration à la place du vrai casse immédiatement la promesse « l'app vous écoute ».

**Independent Test**: Seuil, toucher l'Onde, dire « Je m'appelle Camille » : « Bonjour, Camille. » ; Profil : initiale « C ».

**Acceptance Scenarios**:

1. **Given** l'étape « Quel est votre prénom ? », **When** l'utilisateur touche l'Onde et dit un prénom seul (« Déogratias »), **Then** « Bonjour, Déogratias. » s'affiche et le profil enregistre « Déogratias ».
2. **Given** l'écoute, **When** il dit une phrase de présentation (« Je m'appelle Camille », « Moi c'est Camille », « Mon prénom est Camille », « C'est Camille »), **Then** seul « Camille » est retenu.
3. **Given** un prénom composé (« Jean-Pierre »), **When** il est reconnu, **Then** il est conservé entier avec majuscules à chaque partie.
4. **Given** l'écoute, **When** l'utilisateur ne dit rien pendant 6 s, ou que rien d'exploitable n'est reconnu, **Then** l'écran revient à « Quel est votre prénom ? » sans rien enregistrer ; il peut réessayer.
5. **Given** l'écoute, **When** l'app passe en arrière-plan, **Then** l'écoute s'arrête sans rien enregistrer (comportement 001 inchangé).
6. **Given** la permission de reconnaissance vocale refusée, **When** l'utilisateur touche l'Onde, **Then** la légende devient « Autoriser le micro » et un nouveau toucher ouvre les Réglages (comportement 001 du micro refusé).
7. **Given** l'écoute en cours, **When** l'utilisateur parle, **Then** l'Onde suit le niveau de sa voix comme avant.

---

### User Story 2 - Une Partition faite de ses vrais mots (Priority: P1)

L'utilisateur termine une prise. Le Retour montre la Partition de ce qu'il a réellement dit : une barre par mot prononcé, haute quand la voix porte, basse quand elle faiblit, des silences marqués, et un repère magenta sur chaque vrai tic (« euh », « du coup », « en fait »…). Le score et la phrase déclic en découlent. La transcription (feuille Transcription) est son texte.

**Why this priority**: c'est la valeur centrale du coach ; une analyse de démonstration identique à chaque prise ne dit rien de la parole de l'utilisateur.

**Independent Test**: prise de 20 s en disant « Du coup, euh, je pense que la lecture rend libre. » : Retour avec ces mots, 2 repères de tics (« Du coup », « euh »), score = règle 008 avec 2 tics.

**Acceptance Scenarios**:

1. **Given** une prise terminée avec parole, **When** le Retour s'affiche, **Then** la Partition contient exactement les mots reconnus, dans l'ordre, chacun avec son début et sa fin dans l'enregistrement.
2. **Given** les mots reconnus, **When** l'un d'eux (ou une suite de mots) est un tic de la liste, **Then** il porte un repère magenta ; une expression de plusieurs mots (« du coup ») compte pour un seul tic et un seul repère.
3. **Given** « genre » suivi de « de » (« ce genre de livre »), **When** l'analyse s'exécute, **Then** il n'est pas compté comme tic.
4. **Given** une pause de 1 s ou plus entre deux mots, **When** la Partition s'affiche, **Then** un silence y est marqué entre ces mots.
5. **Given** l'enregistrement, **When** la hauteur d'une barre est calculée, **Then** elle reflète le niveau de voix mesuré pendant ce mot (plus fort ⇒ plus haute), dans les bornes de la Partition existante.
6. **Given** n tics réels et a temps PREP absents, **When** le score est calculé, **Then** il suit la règle 008 (94 − 4 n − 8 a, borné 44–96) ; la phrase déclic suit la règle 008.
7. **Given** une prise sans aucune parole reconnue, **When** le Retour s'affiche, **Then** la Partition est vide, aucun tic, score minimal (44), déclic « Il manque votre Point. ».
8. **Given** l'analyse en cours après « Terminer », **When** l'utilisateur attend, **Then** l'Onde passe au repos (respiration) jusqu'à l'ouverture du Retour ; aucun texte ajouté.

---

### User Story 3 - Repli sûr sans moteur vocal (Priority: P2)

Sur un appareil ou un environnement sans reconnaissance vocale (moteur indisponible, langue non prise en charge, permission refusée, tests automatisés), l'app continue de fonctionner : le Seuil accepte la voix comme avant (prénom de démonstration) et la Prise produit l'analyse de démonstration.

**Why this priority**: robustesse ; aucun parcours ne doit se bloquer faute de moteur.

**Independent Test**: environnement sans moteur : Seuil → « Bonjour, Alex. » ; Prise → Partition de démonstration (62 mots, 3 tics).

**Acceptance Scenarios**:

1. **Given** aucun moteur de reconnaissance disponible au démarrage, **When** l'app démarre, **Then** les services de démonstration sont utilisés (Seuil et Prise inchangés depuis 009).
2. **Given** un moteur disponible mais la transcription de la prise échoue (permission refusée, langue non prise en charge, erreur du moteur, pas d'enregistrement, délai dépassé sans mot), **When** le Retour s'affiche, **Then** l'analyse de démonstration est utilisée.
3. **Given** la transcription dépasse 45 s, **When** des mots ont déjà été reconnus, **Then** l'analyse se fait sur ces mots ; sinon, repli démonstration.

### Edge Cases

- Prénom reconnu avec ponctuation ou en minuscules (« camille. ») : « Camille ».
- Transcription « Je m'appelle » sans prénom : rien d'exploitable ⇒ retour à la question.
- Mots non alphabétiques en premier (« 42 ») : rien d'exploitable.
- Prénom de plus de 40 caractères : tronqué à 40 (règle 001).
- Prise mise en pause : l'enregistrement ne contient pas la pause ; les horodatages et niveaux de voix sont ceux de l'enregistrement.
- Le moteur omet parfois les hésitations (« euh ») : seules les hésitations transcrites sont comptées.
- Moteur restituant le texte sans horodatage par mot : mots répartis uniformément sur la durée parlée.
- Moteur restituant la transcription en plusieurs morceaux : morceaux recollés dans l'ordre, sans doublon.
- Reconnaissance sur l'appareil indisponible pour le français : nouvelle tentative avec la reconnaissance standard du système.

## Requirements *(mandatory)*

### Functional Requirements

**Prénom au Seuil (US1)**
- **FR-001**: Toucher l'Onde à l'étape du prénom MUST lancer une écoute réelle en français ; l'Onde MUST suivre le niveau de la voix pendant l'écoute.
- **FR-002**: L'écoute MUST se terminer d'elle-même 0,9 s après la dernière parole reconnue, ou 5 s après le début de la parole, ou à 6 s sans parole.
- **FR-003**: Le prénom MUST être extrait de la transcription : formules de présentation retirées (« je m'appelle », « moi c'est », « mon prénom c'est / est », « c'est », « je suis », salutations et hésitations initiales), premier mot restant retenu s'il est alphabétique (traits d'union et apostrophes admis), majuscule à chaque partie, 40 caractères au plus.
- **FR-004**: Un prénom extrait MUST être enregistré au profil et affiché « Bonjour, [Prénom]. » ; sinon (silence, rien d'exploitable), retour à la question sans enregistrement.
- **FR-005**: Permission de reconnaissance refusée ⇒ même comportement que le micro refusé (« Autoriser le micro », Réglages au toucher suivant).
- **FR-006**: Annulation (arrière-plan, sortie) MUST arrêter l'écoute sans rien enregistrer.

**Analyse de la Prise (US2)**
- **FR-007**: À la fin d'une prise, l'enregistrement MUST être transcrit en français, avec début et fin de chaque mot.
- **FR-008**: Le niveau de voix MUST être relevé pendant l'enregistrement (hors pauses) et aligné sur le temps de l'enregistrement ; l'énergie d'un mot = niveau moyen pendant ce mot.
- **FR-009**: Tics détectés : « euh », « heu », « hum », « bah », « ben », « bref », « voilà », « genre » (sauf suivi de « de »), « du coup », « en fait », « tu vois », « tu sais », « en gros », « on va dire », « je veux dire » ; insensible à la casse, aux accents d'apostrophe et à la ponctuation ; une expression = un mot de la Partition, un tic.
- **FR-010**: Silence marqué entre deux mots séparés d'au moins 1 s.
- **FR-011**: Temps PREP : bandes de la Partition réparties dans le temps parlé selon les proportions de la bande PREP (18 / 24 / 38 / 20 %) ; un temps est présent si la prise a atteint sa part de durée (règle 008) et que des mots y tombent.
- **FR-012**: Score et déclic MUST suivre les règles 008 ; sans aucun mot : Partition vide, score 44.
- **FR-013**: Pendant l'analyse, l'Onde de la Prise MUST être au repos ; aucun texte ajouté (≤ 12 mots).

**Repli et injection (US3)**
- **FR-014**: Les services vocaux réels MUST être utilisés quand le moteur de reconnaissance est disponible ; sinon les services de démonstration (prénom « Alex », analyse 009).
- **FR-015**: Toute défaillance de transcription d'une prise (FR-007) autre que « aucune parole » MUST produire l'analyse de démonstration ; délai maximal 45 s.
- **FR-016**: La reconnaissance MUST d'abord être tentée sur l'appareil quand c'est possible ; en cas d'indisponibilité, une seconde tentative sans cette contrainte.

### Key Entities

- **Mot horodaté** : texte, début, fin (secondes de l'enregistrement), énergie, tic, silence.
- **Relevé de niveau** : suite (temps de l'enregistrement, niveau 0–1).
- **Expression de tic** : suite de 1 à 3 mots normalisés ; exception contextuelle (« genre de »).
- **Résultat d'écoute du prénom** : prénom | aucune parole | refusé | annulé.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sur 10 essais avec des prénoms français courants dits seuls ou après « Je m'appelle », au moins 9 affichent le bon prénom.
- **SC-002**: Le prénom s'affiche en moins de 1,5 s après la fin de la parole.
- **SC-003**: Sur une prise contenant 5 tics de la liste effectivement transcrits, 100 % portent un repère et le score les compte tous.
- **SC-004**: Le Retour d'une prise de 2 min s'affiche en moins de 15 s après « Terminer » sur un iPhone récent.
- **SC-005**: Sans moteur vocal, 100 % des scénarios 001–010 restent verts.
- **SC-006**: Aucun parcours (Seuil, Prise, Retour) ne reste bloqué en cas d'erreur du moteur : issue en 45 s au plus.

## Assumptions

- Moteur : reconnaissance vocale du système (iOS, en priorité sur l'appareil) ; un build natif de développement est nécessaire (module natif, permissions « reconnaissance vocale » et « micro »).
- Android : la transcription d'un fichier enregistré n'est pas garantie (format) ⇒ repli démonstration pour la Prise ; le prénom fonctionne par écoute directe.
- Au Seuil, le moteur vocal écoute lui-même le micro (et fournit le niveau de l'Onde) : l'enregistreur de l'Onde n'est pas démarré en parallèle pour éviter deux captures simultanées.
- Seul le premier mot du prénom est retenu (« Marie Dupont » ⇒ « Marie ») ; un prénom rare peut être mal reconnu (limite du moteur).
- La détection PREP reste temporelle (règle 008) ; la détection sémantique du Point, de la Raison et de l'Exemple est hors périmètre.
- L'évolution des tics du Profil (010) n'est pas recalculée.
