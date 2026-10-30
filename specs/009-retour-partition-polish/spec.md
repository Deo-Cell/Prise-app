# Feature Specification: Finitions du Retour — Partition dense, score entier, lettres PREP centrées

**Feature Branch**: `009-retour-partition-polish`

**Created**: 2026-10-30

**Status**: Draft

**Input**: User description: "Corriger 3 régressions visuelles sur l'écran Retour (DESIGN.md §5.2, §5.3, prototype) : 1) Partition — sur un enregistrement court, seules 8 barres étirées avec de grands trous et aucun tic ; exiger une silhouette dense d'environ 50 à 60 barres (2,5 px, 8–42 px, non jouées `track`, jouées `magenta`) et des repères de tics magenta lumineux visibles même pour un court extrait. 2) Score tronqué en haut (lineHeight 0,9 × 112) — l'afficher intégralement. 3) Lettres P/R/E décentrées ou coupées dans les capsules de 56 — centrage optique parfait."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Partition lisible même après une prise courte (Priority: P1)

Après une prise de 10 à 15 s sur un défi de 2 min, l'utilisateur voit au Retour une onde complète et serrée (comme dans la maquette), avec les points magenta des tics au-dessus de leurs barres ; il peut toucher un repère pour réécouter.

**Why this priority**: la Partition est le support de la prise de conscience ; une onde clairsemée sans repère la vide de son sens.

**Independent Test**: terminer une prise après 12 s sur 120 s : la Partition montre une onde dense d'une soixantaine de barres régulièrement espacées et 3 repères de tics.

**Acceptance Scenarios**:

1. **Given** une prise de 12 s sur 120 s, **When** le Retour s'affiche, **Then** la Partition montre entre 50 et 62 barres, sans trou plus large que deux espacements ordinaires, hors silences.
2. **Given** une prise de n'importe quelle durée, **When** la Partition s'affiche, **Then** chaque tic prononcé a son point magenta lumineux au-dessus de sa barre.
3. **Given** une prise complète, **When** la Partition s'affiche, **Then** le rendu est identique à aujourd'hui (même nombre de barres, mêmes repères).
4. **Given** une prise courte, **When** l'utilisateur réécoute, **Then** la tête de lecture et le karaoké parcourent toute l'onde au rythme de l'enregistrement.

---

### User Story 2 - Score affiché en entier (Priority: P1)

Le score géant du Retour (ex. « 70 ») s'affiche sans que le haut de ses chiffres soit coupé, sur tous les iPhone, quel que soit le chiffre.

**Independent Test**: afficher les scores 44, 70, 77, 96 : aucun chiffre n'est rogné en haut ni en bas.

**Acceptance Scenarios**:

1. **Given** le Retour, **When** le score s'affiche, **Then** le haut des chiffres est entièrement visible.
2. **Given** la Prise, **When** le chronomètre s'affiche, **Then** il est lui aussi entièrement visible.

---

### User Story 3 - Lettres PREP centrées (Priority: P2)

Dans les capsules PREP (56) et le bouton « ? », la lettre est centrée optiquement à mi-hauteur, ni coupée ni décalée, pour une capsule présente comme absente.

**Independent Test**: capture agrandie : l'espace au-dessus et au-dessous de la lettre « P » est égal à ±1 pt près.

**Acceptance Scenarios**:

1. **Given** une capsule présente ou absente, **When** elle s'affiche, **Then** sa lettre est entière et centrée verticalement.
2. **Given** la feuille Méthode PREP, **When** ses pastilles de 48 s'affichent, **Then** leurs lettres sont centrées de la même manière.

### Edge Cases

- Prise de moins de 1 s : l'onde dense s'affiche tout de même ; la réécoute couvre la durée réelle.
- Taille de texte système agrandie : score et lettres restent entiers (pas d'agrandissement au-delà du cadre prévu).
- Thème clair : mêmes règles.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La Partition MUST afficher la transcription complète de la prise, répartie sur toute la durée réellement parlée : entre 50 et 62 barres, quelle que soit la durée.
- **FR-002**: Les barres MUST conserver largeur 2,5, hauteur 8–42 selon l'énergie (silence 2), couleurs non joué `track` / tic non joué violet 45 % / joué `magenta` (DESIGN.md §5.3).
- **FR-003**: Chaque tic de la transcription MUST avoir un repère magenta 8 lumineux au-dessus de sa barre, quelle que soit la durée de la prise.
- **FR-004**: La présence des temps PREP, le score et la phrase-déclic MUST continuer de suivre la fraction parlée (règles 008 FR-009) ; le nombre de tics est celui de la transcription affichée.
- **FR-005**: Les grands chiffres (score, chronomètre) MUST avoir une hauteur de ligne au moins égale à la hauteur de la police (1,26 em pour Outfit), de sorte qu'aucun chiffre ne soit rogné.
- **FR-006**: Les lettres des capsules PREP, du bouton « ? » et des pastilles de la feuille Méthode PREP MUST avoir une hauteur de ligne au moins égale à la hauteur de la police et être centrées verticalement dans leur forme.

### Key Entities

- **Résultat de prise** (008) : mots, temps PREP, tics, score, déclic, durée parlée.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Pour toute durée de prise, la Partition compte entre 50 et 62 barres et autant de repères que de tics de la transcription (3 pour la transcription de démonstration).
- **SC-002**: 0 chiffre rogné pour les scores 44 à 96 et pour les chronos 0:00 à 3:00.
- **SC-003**: Écart haut/bas de la lettre dans sa capsule ≤ 1 pt sur capture agrandie.
- **SC-004**: Aucune régression des scénarios automatisés 001–008.

## Assumptions

- La transcription reste celle de démonstration (008 Assumptions) ; elle est désormais toujours complète (62 mots, 3 tics) et recalée sur la durée parlée, comme le ferait une vraie reconnaissance vocale qui transcrit tout ce qui a été dit. Conséquence : une prise courte compte ses 3 tics dans le score (au lieu de 0 auparavant).
- 62 barres (transcription de démonstration) est jugé conforme à « environ 50 à 60 » ; c'est exactement le nombre de mots du prototype.
- Hauteur de police Outfit mesurée dans le fichier : ascendante 1,0 em + descendante 0,26 em = 1,26 em.
