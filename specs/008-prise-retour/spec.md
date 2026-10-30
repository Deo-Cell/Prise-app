# Feature Specification: Écran Prise en direct et écran Retour

**Feature Branch**: `008-prise-retour`

**Created**: 2026-10-30

**Status**: Draft

**Input**: User description: "Implémenter l'écran Prise en direct (remplacement de PrisePlaceholder) et l'écran Retour conformément à DESIGN.md §5 et §6 — Prise : rappel du sujet, Onde live réactive au micro, chronomètre géant 68 pt, 4 indicateurs PREP qui s'allument au fur et à mesure, bouton rond Pause/Play + pilule « Terminer ». Retour : score géant /100 (112 pt) et phrase-déclic, 4 capsules PREP interactives avec bulles et « ? » ouvrant la feuille Méthode PREP, Partition (bande PREP, barres par mot, repères de tics réécoutables, tête de lecture, ligne karaoké), Réécouter, Transcription (feuille de texte intégral), « Reprendre » et « Sujet suivant ». Enchaîner plan, tasks, implement sans validation ; tsc 0 erreur, tests 100 %."

**Sources de vérité** : DESIGN.md §5.1 (Onde), §5.2 (Capsules PREP, feuille Méthode PREP, points PREP en Prise), §5.3 (Partition), §6 (Prise, Retour) ; prototype `design-reference/prise-prototype.html` (`start`, `tick`, `finish`, `makeRes`, `tokens`, `fillerIdx`, `segs`, `play`, textes) ; constitution I–V.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prendre la parole (Priority: P1)

Depuis l'Onde d'Aujourd'hui ou un défi de l'Atelier, la Prise s'ouvre plein écran : le sujet en rappel en haut, l'Onde qui réagit à la voix, un grand chronomètre qui avance, « sur 2:00 » dessous, puis 4 points P R E P qui s'allument au fil de la prise. L'utilisateur peut mettre en pause et reprendre, puis toucher « Terminer ». À la fin de la durée prévue, la prise se termine seule.

**Why this priority**: c'est le cœur du produit — sans prise réelle, rien d'autre n'a de sens.

**Independent Test**: lancer une prise de 1 min, parler : l'Onde réagit, le chrono avance ; pause : le chrono et l'Onde se figent, « En pause » s'affiche ; reprise ; « Terminer » → Retour.

**Acceptance Scenarios**:

1. **Given** Aujourd'hui, **When** l'utilisateur touche l'Onde, **Then** la Prise s'ouvre plein écran (barre d'onglets absente), un impact haptique est émis, l'enregistrement de la voix démarre et le chrono part de 0:00.
2. **Given** la Prise en cours, **When** l'utilisateur parle, **Then** l'Onde réagit à l'intensité de sa voix ; **When** il se tait, **Then** l'Onde se calme.
3. **Given** la Prise en cours, **When** les seuils de temps des 4 temps PREP sont franchis (10 %, 33 %, 62 %, 92 % de la durée, anticipés de 4 %), **Then** le point correspondant s'allume en magenta avec un halo et sa lettre passe en encre.
4. **Given** la Prise en cours, **When** l'utilisateur touche Pause, **Then** le chrono s'arrête, l'enregistrement est suspendu, l'Onde redevient au repos, le bouton montre « lecture » et le sous-titre devient « En pause » ; **When** il retouche, **Then** tout reprend.
5. **Given** la Prise, **When** l'utilisateur touche « Terminer » ou que la durée prévue est atteinte, **Then** l'enregistrement s'arrête, un haptique de succès est émis et le Retour s'affiche à la place de la Prise.
6. **Given** le micro refusé, **When** la Prise s'ouvre, **Then** le chrono et les points fonctionnent quand même, l'Onde reste au repos ; au Retour, « Réécouter » est indisponible.
7. **Given** l'app passée en arrière-plan pendant la Prise, **When** l'utilisateur revient, **Then** la Prise est en pause.

---

### User Story 2 - Comprendre son résultat (Priority: P1)

Au Retour : le sujet sur une ligne, un score géant « 84 /100 », une phrase-déclic qui dit l'essentiel, puis 4 capsules P R E P (pleines si le temps est présent, creuses et pulsantes s'il manque) et un bouton « ? ». Toucher une capsule affiche sa bulle (« Point · Votre idée, en une phrase. ») ; « ? » ouvre la feuille Méthode PREP.

**Why this priority**: le retour est la valeur pédagogique de chaque prise.

**Independent Test**: terminer une prise à 80 % de la durée : score, déclic et capsules correspondent aux règles ; toucher chaque capsule montre la bonne bulle 2,2 s.

**Acceptance Scenarios**:

1. **Given** une prise terminée, **When** le Retour s'affiche, **Then** il montre le sujet tronqué sur une ligne, le score (entier 44–96) suivi de « /100 » et la phrase-déclic.
2. **Given** les temps PREP présents/absents, **When** les capsules s'affichent, **Then** un temps présent a un fond dégradé dont l'intensité suit sa force, un temps absent est creux, bordé magenta et pulse.
3. **Given** une capsule présente, **When** l'utilisateur la touche, **Then** sa bulle s'affiche 2,2 s (effleurement) et la Partition joue ce segment ; **Given** une capsule absente, **Then** sa bulle s'affiche en magenta (impact).
4. **Given** le bouton « ? », **When** la feuille Méthode PREP n'a jamais été ouverte, **Then** un anneau magenta pulse autour ; **When** l'utilisateur le touche, **Then** la feuille s'ouvre (4 rangées capsule + nom + définition, barre « Répartition idéale » 18/24/38/20 %, pilule « Essayer · 60 s ») et l'anneau ne réapparaît plus jamais.
5. **Given** la feuille Méthode PREP, **When** l'utilisateur touche « Essayer · 60 s », **Then** une nouvelle prise de 60 s démarre sur le défi « PREP en 60 secondes ».

---

### User Story 3 - Réécouter sa prise sur la Partition (Priority: P2)

Sous les capsules, la Partition : bande PREP proportionnelle, une barre par mot (creux pour les silences), points magenta au-dessus des tics, tête de lecture, ligne karaoké de 5 mots. « Réécouter · 1:36 » lit la prise ; la tête avance et le karaoké suit ; toucher un repère de tic montre « « en fait » » et lit juste autour. « Transcription » ouvre le texte intégral, tics soulignés.

**Why this priority**: renforce la prise de conscience, mais le score et le déclic suffisent déjà à un premier usage.

**Independent Test**: toucher « Réécouter » : la voix enregistrée est jouée, la tête de lecture et le karaoké progressent ; toucher un repère : bulle du tic + lecture courte.

**Acceptance Scenarios**:

1. **Given** le Retour, **When** la Partition s'affiche, **Then** la bande PREP a un segment par temps proportionnel à sa longueur (présent dégradé, absent piste), une barre par mot prononcé (silence = barre de 2), un point magenta au-dessus de chaque tic.
2. **Given** « Réécouter · m:ss », **When** l'utilisateur le touche, **Then** la prise enregistrée est lue, le bouton devient « Pause », les barres jouées passent en magenta, la tête de lecture avance et la ligne karaoké centre le mot courant (mot courant encre, voisins atténués, tics magenta).
3. **Given** une lecture en cours, **When** l'utilisateur touche « Pause », **Then** la lecture s'arrête et le bouton devient « Reprendre l'écoute ».
4. **Given** un repère de tic, **When** l'utilisateur le touche, **Then** une bulle « « en fait » » apparaît au-dessus et la lecture couvre de 2 mots avant à 3 mots après, puis la bulle disparaît 0,9 s après.
5. **Given** « Transcription », **When** l'utilisateur le touche, **Then** une feuille présente le texte intégral prononcé, tics soulignés en magenta, silences « · » atténués.

---

### User Story 4 - Enchaîner (Priority: P2)

En bas du Retour : « Reprendre » relance une prise sur le même sujet et la même durée ; « → » (Sujet suivant) ferme le Retour et passe au sujet suivant.

**Acceptance Scenarios**:

1. **Given** le Retour, **When** l'utilisateur touche « Reprendre », **Then** une nouvelle Prise démarre avec le même sujet, la même durée et le même défi.
2. **Given** le Retour d'une prise du sujet du jour, **When** l'utilisateur touche « → », **Then** le Retour se ferme sur Aujourd'hui avec le sujet suivant affiché.
3. **Given** le Retour d'une prise de défi, **When** l'utilisateur touche « → », **Then** le Retour se ferme sur l'Atelier, le défi suivant en cours.
4. **Given** une prise terminée, **When** l'utilisateur revient à Aujourd'hui ou Atelier, **Then** le Sceau est complet (prise du jour faite), la prise est en tête de Mémoire (« Aujourd'hui », score, signature) et, si c'était le défi en cours, il est coché.

### Edge Cases

- Prise terminée très tôt (< 10 % de la durée) : aucun temps PREP, score plancher 44, déclic « Il manque votre Point. ».
- Terminer pendant la pause : même comportement que sans pause ; la durée retenue est le temps écoulé hors pause.
- Lecture terminée : tête en fin, bouton « Réécouter · m:ss » ; un nouveau toucher repart du début.
- Quitter le Retour pendant la lecture : la lecture s'arrête.
- Appel entrant / interruption audio pendant la Prise : la Prise passe en pause.
- Réduire les animations : pas de pulsation des capsules ni de l'anneau « ? », bulles en fondu.
- Thème clair : intensités de capsules réduites (35 % au lieu de 55 %).
- VoiceOver : chrono annoncé, bouton Pause/Lecture libellé, capsules « Point, présent » / « Exemple, absent », repères « tic en fait ».

## Requirements *(mandatory)*

### Functional Requirements

**Prise (US1)**
- **FR-001**: La Prise MUST s'ouvrir plein écran au-dessus des onglets, avec le sujet (ou le titre du défi) en rappel en haut, centré, atténué.
- **FR-002**: L'Onde MUST être en mode direct, pilotée par le niveau réel du micro ; en pause ou sans micro, elle est au repos.
- **FR-003**: Le chronomètre MUST afficher le temps écoulé hors pause en m:ss (chiffres à chasse fixe, 68 pt) ; dessous « sur m:ss » (durée prévue) ou « En pause ».
- **FR-004**: 4 points P R E P MUST s'allumer quand le temps écoulé atteint respectivement 6 %, 29 %, 58 %, 88 % de la durée prévue.
- **FR-005**: Pause/Lecture MUST suspendre/reprendre chrono et enregistrement (effleurement) ; « Terminer » et la fin de durée MUST terminer la prise (succès).
- **FR-006**: La voix MUST être enregistrée sur l'appareil pendant la prise pour être réécoutée au Retour ; aucun envoi réseau.
- **FR-007**: Mise en arrière-plan ou interruption MUST mettre la Prise en pause.

**Analyse (US2, US3)**
- **FR-008**: Chaque prise terminée MUST produire un résultat : transcription horodatée par mot, tics, 4 temps PREP (présent/absent, force), score, phrase-déclic, durée parlée.
- **FR-009**: Règles du résultat (prototype) : temps présent si la fraction parlée atteint son seuil (10 / 33 / 62 / 92 %) ; score = clamp(94 − 4 × tics − 8 × temps absents, 44, 96) ; déclic = « Il manque la conclusion. Revenez à votre Point. » si le premier absent est le Point final, sinon « Il manque votre <nom>. » ; sans absent : « Structure nette. Vos tics tombent aux transitions. » si ≥ 3 tics, sinon « Structure nette, voix posée. ».

**Retour (US2)**
- **FR-010**: Le Retour MUST afficher sujet (1 ligne), score 112 pt + « /100 », déclic (23/500).
- **FR-011**: 4 capsules MUST refléter présence et force ; toucher → bulle 2,2 s (textes DESIGN.md §5.2) + lecture du segment si présent.
- **FR-012**: Le bouton « ? » MUST ouvrir la feuille Méthode PREP ; anneau pulsant tant qu'elle n'a jamais été ouverte (mémorisé sur l'appareil) ; « Essayer · 60 s » lance le défi « PREP en 60 secondes ».

**Partition (US3)**
- **FR-013**: La Partition MUST présenter bande PREP, barres par mot (8–42, silences 2), repères de tics (zone de toucher ≥ 44), tête de lecture, ligne karaoké de 5 mots.
- **FR-014**: « Réécouter · m:ss » / « Pause » / « Reprendre l'écoute » MUST piloter la lecture de l'enregistrement ; tête, barres jouées et karaoké MUST suivre la position.
- **FR-015**: Toucher un repère MUST montrer la bulle du tic et lire [mot − 2 ; mot + 3], bulle masquée 0,9 s après.
- **FR-016**: « Transcription » MUST ouvrir une feuille avec le texte intégral (tics soulignés magenta, silences « · » atténués).

**Enchaîner (US4)**
- **FR-017**: « Reprendre » MUST relancer une Prise avec les mêmes paramètres ; « → » MUST fermer le Retour et avancer au sujet suivant (Aujourd'hui) ou revenir à l'Atelier (défi).
- **FR-018**: À la fin d'une prise, MUST être enregistrés : la prise en tête de Mémoire (date du jour, sujet, score, graine de signature), le jour comme fait (Sceau complet), le défi en cours coché le cas échéant.

**Transverses**
- **FR-019**: Mots visibles : Prise ≤ 12 hors sujet ; Retour ≤ 12 hors sujet et hors ligne karaoké (citation de la parole de l'utilisateur, au même titre que le sujet) ; feuilles PREP et Transcription ouvertes volontairement (exemptées comme la feuille Profil). Sont des glyphes, non des mots (comme ↻ en 002) : nombres, chronos et durées, lettres isolées des temps P R E P, « → » et « ? ».
- **FR-020**: Haptiques : impact au départ, effleurement pause/capsule/repère/transcription, impact capsule absente, succès à la fin.

### Key Entities

- **Prise** : sujet, durée prévue, niveau, défi éventuel ; temps écoulé, pause, enregistrement.
- **Résultat** : mots (texte, début/fin, énergie, tic, silence), temps PREP (lettre, nom, premier/dernier mot, présent, force), score, déclic, durée parlée, enregistrement.
- **Prise passée** (Mémoire, 007) : date, sujet, score, graine.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: De l'Onde à la voix enregistrée : la Prise est prête à écouter en moins de 1 s.
- **SC-002**: L'Onde réagit à la voix sans retard perceptible (< 100 ms).
- **SC-003**: 100 % des résultats respectent les règles de score et de déclic (FR-009) pour toute fraction parlée et tout nombre de tics.
- **SC-004**: La réécoute démarre en moins de 300 ms et la tête de lecture reste alignée sur la voix (écart < 1 mot).
- **SC-005**: Après une prise, Mémoire, Sceau et défi sont à jour dans 100 % des cas.
- **SC-006**: Comparaison avec le prototype : un relecteur juge Prise, Retour, Partition et feuilles conformes.
- **SC-007**: Aucune régression des scénarios automatisés 001–007.

## Assumptions

- **Analyse de démonstration** : DESIGN.md §5.2–5.3 prévoit la reconnaissance vocale sur l'appareil (horodatage par mot) et un appel de modèle de langage pour les temps PREP ; aucun des deux n'est disponible dans le projet. Comme pour les statistiques (002) et l'Atelier (007), le résultat vient d'un analyseur local reproduisant le prototype (texte, tics, temps PREP, score), recalé sur la durée réellement parlée ; il est remplaçable par l'analyse réelle sans changer les écrans. L'enregistrement, l'Onde et la réécoute sont, eux, réels.
- Le coaching haptique en direct des tics (prototype) est hors périmètre : il exige une détection réelle des tics pendant la prise.
- Dynamic Island / Live Activity (DESIGN.md §6) hors périmètre.
- Toucher une carte Mémoire reste sans action (le Retour d'une prise passée n'est pas conservé).
- Le niveau (molette) est transmis à la Prise sans effet visible dans cette version.
