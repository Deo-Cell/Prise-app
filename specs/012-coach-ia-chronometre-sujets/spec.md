# Feature Specification: Coach IA, compte à rebours et sujets philosophiques

**Feature Branch**: `012-coach-ia-chronometre-sujets`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Suite aux premiers tests réels : (1) signal sonore discret, haptique et chrono magenta aux 10 dernières secondes de la Prise sans perturber l'enregistrement ; (2) analyse < 3 s via Groq Whisper (`whisper-large-v3-turbo`, fr, horodatage par mot, prompt qui garde les tics) quand une clé `EXPO_PUBLIC_GROQ_API_KEY` est configurée, repli natif limité à 10 s, Onde en pulsation douce pendant l'analyse ; (3) coach LLM Groq (`json_object`) recevant sujet, durées, niveau et transcription : PREP réel, déclic, critique de fond, éléments de réponse, version corrigée PREP, 2–4 suggestions, ouvert par un bouton d'un mot « Coach » sous la Partition dans une feuille de verre épais ; (4) notation stricte (pertinence, structure PREP réelle, fluidité, complétude) où 85+ se mérite ; (5) 25–30 questions existentielles et philosophiques ; `.env.example` avec `EXPO_PUBLIC_GROQ_API_KEY=`, aucune clé dans le code."

**Sources de vérité** : DESIGN.md §4 (haptique), §5.1 (Onde), §5.3 (Partition, feuilles), §6 (Prise, Retour) ; 008 (Prise / Retour), 011 (transcription, tics, Partition réelle) ; constitution I–V.

## Clarifications

### Session 2026-12-06

- Q: Le déclic du coach est demandé « ≤ 10 mots », mais le Retour compte déjà 5 mots fixes (« Reprendre l’écoute », « Transcription », « Coach », « Reprendre »). → A: la constitution prévaut : déclic **≤ 7 mots** ; un déclic du coach plus long est remplacé par le déclic local.
- Q: Clé Groq dans l'app ou Edge Function ? → A: clé `EXPO_PUBLIC_GROQ_API_KEY` (lue depuis `.env`, jamais versionnée) avec adresse de base configurable ; un proxy (Edge Function) pourra la remplacer sans toucher aux écrans. Une clé `EXPO_PUBLIC_` reste extractible du binaire : usage personnel / recette uniquement.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sentir la fin approcher (Priority: P1)

Pendant une Prise de 2 min, à 1:50 un bip bref et doux retentit, le téléphone vibre une fois et le chrono passe en magenta jusqu'à la fin. L'enregistrement continue sans coupure.

**Why this priority**: sans repère, l'orateur est coupé net en pleine phrase ; c'est le défaut le plus visible des tests réels.

**Independent Test**: Prise de 60 s ; à 0:50 bip + vibration + chrono magenta ; la réécoute contient la voix avant et après le bip.

**Acceptance Scenarios**:

1. **Given** une Prise en cours, **When** le temps restant passe à 10 s, **Then** un son court embarqué est joué une seule fois, une impulsion haptique « Impact » est émise et le chrono devient magenta.
2. **Given** les 10 dernières secondes, **When** l'utilisateur met en pause puis reprend, **Then** le signal n'est pas rejoué ; le chrono reste magenta.
3. **Given** une durée ≤ 10 s ou une Prise terminée avant les 10 dernières secondes, **Then** aucun signal.
4. **Given** le son joué, **Then** l'enregistrement micro n'est ni coupé ni mis en pause ; aucun mot n'est ajouté à l'écran.

---

### User Story 2 - Un retour en quelques secondes (Priority: P1)

Après « Terminer », l'Onde pulse doucement puis le Retour s'affiche en ~3 s avec la vraie transcription (tics compris).

**Why this priority**: l'attente actuelle (jusqu'à 45 s) casse le rythme de l'entraînement.

**Independent Test**: clé Groq configurée, Prise de 30 s : Retour < 3 s (réseau correct) avec les mots prononcés et les « euh ». Mode avion : Retour en ≤ 10 s via le moteur du système ou la démonstration.

**Acceptance Scenarios**:

1. **Given** une clé Groq configurée et un enregistrement, **When** la Prise se termine, **Then** l'audio est transcrit par Whisper (`whisper-large-v3-turbo`, `fr`, horodatage par mot, prompt conservant « euh, heu, en fait, du coup, genre, voilà ») et la Partition est construite à partir de ces mots.
2. **Given** pas de clé, hors-ligne, erreur ou délai Groq dépassé (8 s), **Then** l'analyse bascule sur la transcription du système limitée à 10 s, puis sur la démonstration ; l'utilisateur n'est jamais bloqué.
3. **Given** l'analyse en cours, **Then** l'Onde pulse doucement (aucun mot) ; avec « Réduire les animations », elle reste au repos.
4. **Given** une transcription Whisper vide ou une hallucination connue sur silence (« Sous-titres réalisés par… »), **Then** la prise est traitée comme muette.

---

### User Story 3 - Un coach qui juge le fond (Priority: P1)

Sur le Retour, sous la Partition, un bouton « Coach » ouvre une feuille de verre épais : critique sur le fond face au sujet, éléments de réponse, version corrigée selon PREP, suggestions concrètes. Les capsules PREP et le déclic reflètent le contenu réel.

**Why this priority**: le PREP chronométrique et le score généreux trompaient l'utilisateur ; le cœur de la promesse est d'apprendre à mieux argumenter.

**Independent Test**: Prise réelle sur « Doit-on tout pardonner ? » : capsules issues du contenu ; « Coach » ouvre la feuille avec critique, axes, version corrigée balisée [Point] [Raison] [Exemple] [Point final], 2–4 suggestions.

**Acceptance Scenarios**:

1. **Given** une transcription Groq non vide, **When** l'analyse se termine, **Then** le coach reçoit le sujet exact, la durée prévue, la durée parlée, le niveau (1–5) et la transcription numérotée, et renvoie un JSON validé.
2. **Given** le JSON du coach, **Then** chaque pilier P, R, E, P final reçoit `present` et `strength` (0–1) du contenu ; son premier mot place le segment dans la Partition ; un pilier absent a une part nulle.
3. **Given** un déclic du coach de ≤ 7 mots, **Then** il remplace le déclic local ; sinon le déclic local est gardé.
4. **Given** un coach disponible, **Then** le bouton « Coach » apparaît à droite de « Transcription » ; le Retour reste ≤ 12 mots.
5. **Given** coach indisponible (sans clé, délai 10 s, réponse invalide), **Then** pas de bouton « Coach » ; Partition, score et déclic locaux s'affichent.
6. **Given** la feuille Coach ouverte, **Then** elle affiche, en verre épais, la critique, 1 à 4 éléments de réponse, la version corrigée (balises PREP en magenta) et 2 à 4 suggestions.

---

### User Story 4 - Une note qui se mérite (Priority: P2)

Le score sur 100 combine pertinence et profondeur, structure PREP réelle, fluidité (tics par minute, débit, longs silences) et complétude temporelle. Un discours de 15 s sur 2 min, hors-sujet ou superficiel ne dépasse pas ~40–55 ; 85+ exige pertinence, profondeur, 4 piliers solides et très peu de tics.

**Why this priority**: une note gonflée ôte toute valeur au progrès mesuré.

**Independent Test**: tests unitaires du barème : prise courte plafonnée, hors-sujet plafonné, prise parfaite ≥ 85, prise parfaite avec tics < 85.

**Acceptance Scenarios**:

1. **Given** 15 s parlées sur 120 s, **Then** score ≤ 35.
2. **Given** pertinence < 0,4, **Then** score ≤ 45 ; pertinence < 0,6 ⇒ ≤ 60.
3. **Given** moins de 30 mots, **Then** score ≤ 40.
4. **Given** sans coach (pertinence inconnue), **Then** score ≤ 84.
5. **Given** 4 piliers ≥ 0,6, pertinence ≥ 0,8, profondeur ≥ 0,75, ≤ 2 tics/min, débit 110–170 mots/min et temps complet, **Then** score ≥ 85.
6. **Given** aucune parole, **Then** score 0.

---

### User Story 5 - Des sujets qui font penser (Priority: P3)

Le sujet du jour devient une question existentielle, morale ou philosophique parmi 28 (« Doit-on tout pardonner ? »…), typographie française (espace fine insécable avant « ? »).

**Independent Test**: Aujourd'hui affiche « Doit-on tout pardonner ? » ; ↻ passe à la suivante ; le lendemain, la suivante.

**Acceptance Scenarios**:

1. **Given** le catalogue, **Then** 28 questions courtes (≤ 12 mots), uniques, chacune terminée par « U+202F ? », incluant les 12 questions demandées et des thèmes justice, solitude, courage, temps, amour, culpabilité, doute.
2. **Given** `topicOfDay` / `nextTopic`, **Then** comportement inchangé (rotation quotidienne, ↻, index ramené dans la liste).

### Edge Cases

- Groq répond 401/429/5xx ⇒ repli natif sans message.
- Clé placeholder (`your-groq-key`) ⇒ considérée absente.
- Pause pendant les 10 dernières secondes ⇒ chrono magenta conservé, aucun nouveau bip.
- Coach renvoie des indices de mots hors bornes ou désordonnés ⇒ indices bornés et rendus croissants.
- Coach renvoie moins de 2 suggestions ⇒ la feuille affiche celles reçues ; plus de 4 ⇒ 4 premières.
- Transcription Groq sans horodatage par mot ⇒ mots répartis sur la durée parlée.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La Prise MUST jouer un son court embarqué, une impulsion haptique « Impact » et passer le chrono en `magenta` quand le temps restant franchit 10 s (une fois par Prise, durée > 10 s).
- **FR-002**: Le son MUST être joué sans arrêter, couper ni mettre en pause l'enregistrement en cours.
- **FR-003**: Aucun texte MUST n'être ajouté à la Prise pour le compte à rebours.
- **FR-004**: Avec une clé Groq configurée, l'analyse MUST transcrire l'enregistrement via Whisper (`whisper-large-v3-turbo`, `language=fr`, `response_format=verbose_json`, `timestamp_granularities[]=word`, `temperature=0`, prompt conservant les tics), délai 8 s.
- **FR-005**: En échec Groq ou sans clé, l'analyse MUST utiliser la transcription du système avec un délai ≤ 10 s, puis la démonstration.
- **FR-006**: Pendant l'analyse, l'Onde MUST pulser doucement (mode « analyse ») ; au repos si « Réduire les animations ».
- **FR-007**: Après une transcription Groq non vide, l'analyse MUST appeler le coach LLM (`openai/gpt-oss-120b`, `reasoning_effort: low`, `response_format: json_object`, délai 10 s) avec sujet, durée prévue, durée parlée, niveau 1–5 et transcription numérotée.
- **FR-008**: La réponse du coach MUST être validée : 4 piliers (`present`, `strength` 0–1, `first` indice), `relevance` et `depth` 0–1, `declic`, `critique`, `axes` (1–4), `corrected`, `suggestions` (≤ 4) ; toute réponse invalide ⇒ coach absent.
- **FR-009**: Avec coach, les piliers PREP du résultat MUST venir du coach (part nulle si absent) ; sans coach, PREP temporel (011).
- **FR-010**: Le déclic MUST compter ≤ 7 mots lexicaux ; déclic du coach trop long ⇒ déclic local.
- **FR-011**: Le Retour MUST afficher un bouton « Coach » sous la Partition, à côté de « Transcription », uniquement si un coach existe ; il ouvre une feuille `formSheet` en verre épais.
- **FR-012**: La feuille Coach MUST afficher critique, éléments de réponse, version corrigée (balises [Point] [Raison] [Exemple] [Point final] en magenta) et suggestions.
- **FR-013**: Le score MUST suivre le barème strict (data-model) : contenu 40, structure 25, fluidité 20, complétude 15, plafonds (complétude, pertinence, longueur, sans coach, seuil 85).
- **FR-014**: Le déclic local MUST signaler une prise trop courte (< 50 % du temps) avant les piliers manquants.
- **FR-015**: Le catalogue de sujets MUST contenir 28 questions (FR-US5) ; `topicOfDay` et `nextTopic` inchangés.
- **FR-016**: `.env.example` MUST déclarer `EXPO_PUBLIC_GROQ_API_KEY=` ; aucune clé Groq (`gsk_…`) ne MUST figurer dans les fichiers versionnés (test `noSecrets`).

### Key Entities

- **Coach** : verdict du LLM (piliers, pertinence, profondeur, déclic, critique, axes, version corrigée, suggestions).
- **GroqClient** : transcription Whisper et complétion JSON, `fetch` injectable.
- **ScoreInput** : mots, piliers, durées, pertinence et profondeur optionnelles.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Prise de 2 min ⇒ Retour en ≤ 3 s (réseau 4G/Wi-Fi, clé configurée) ; ≤ 12 s sans réseau.
- **SC-002**: Le signal des 10 s survient à ± 0,2 s et la réécoute ne présente aucune coupure.
- **SC-003**: 100 % des écrans Prise et Retour ≤ 12 mots (tests `priseWords`).
- **SC-004**: Barème : prise de 15 s / 120 s ≤ 35 ; hors-sujet ≤ 45 ; sans coach ≤ 84 ; prise exemplaire ≥ 85 (tests).
- **SC-005**: Aucune clé dans le dépôt (`noSecrets` vert).

## Assumptions

- Groq expose l'API compatible OpenAI (`/audio/transcriptions`, `/chat/completions`) ; RN envoie le fichier via `FormData` `{ uri, name, type }`.
- `openai/gpt-oss-120b` (raisonnement bref) répond en ~1,7 s ; le nom du modèle est une constante (`llama-3.3-70b-versatile` retiré par Groq, déc. 2026).
- Le son est un WAV de ~150 ms généré et embarqué (`assets/sounds/final.wav`).
- iOS : en mode enregistrement (`allowsRecording`), la lecture d'un son court ne stoppe pas l'enregistreur (vérification manuelle).
- Le coach n'est pas persisté (Mémoire inchangée : score et tics seulement).
