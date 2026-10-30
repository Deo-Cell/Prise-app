# Feature Specification: Finitions visuelles — cartes sans barre blanche, Dock centré, initiale dans le Sceau

**Feature Branch**: `005-visual-finish`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Finitions visuelles : suppression de la barre blanche des cards, centrage franc du Dock, et initiale du prénom dans le profil" (détails : contour discret blanc à 8 %, fond obsidienne lisse avec léger flou ; libellés du Dock remontés de 5 ; initiale majuscule du prénom au centre du Sceau, anneau violet → magenta, fond net et contrasté).

**Constat (captures iPhone vs maquette Claude Design)**:
- Les cartes (molettes Durée / Niveau, tuiles du Profil) portent un trait blanc rigide horizontal à leur sommet ; la maquette montre une carte obsidienne lisse, cerclée d'un contour fin et discret, sans coupure lumineuse.
- Dans le Dock, « Aujourd'hui » et « Atelier » restent visiblement sous la mi-hauteur de la capsule et de la lentille, malgré la compensation de 2 appliquée précédemment.
- Le Sceau de profil affiche un point magenta décalé sur un fond gris terne ; la maquette attend l'initiale du prénom de l'utilisateur, lisible, au centre de l'anneau de progression.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cartes obsidienne lisses (Priority: P1)

Sur Aujourd'hui et dans le Profil, chaque carte apparaît comme une plaque sombre et lisse, légèrement translucide, bordée d'un contour fin et discret, sans trait blanc à son sommet.

**Why this priority**: c'est l'écart le plus visible avec la maquette ; il touche chaque écran.

**Independent Test**: comparer une carte molette à la maquette en thème sombre : aucun trait clair au sommet, contour à peine perceptible tout autour.

**Acceptance Scenarios**:

1. **Given** Aujourd'hui en thème sombre, **When** les molettes s'affichent, **Then** aucune ligne claire n'apparaît en haut des cartes et le contour est uniforme sur les quatre côtés.
2. **Given** le Profil ouvert, **When** les tuiles et les rangées de réglages s'affichent, **Then** elles suivent le même rendu.
3. **Given** « Réduire la transparence », **When** une carte s'affiche, **Then** elle reste un aplat opaque, avec le même contour discret.
4. **Given** le thème clair, **When** une carte s'affiche, **Then** elle reste lisible avec le contour du thème clair, sans trait blanc.

---

### User Story 2 - Libellés du Dock à mi-hauteur (Priority: P1)

Dans le Dock, les libellés « Aujourd'hui » et « Atelier » sont visuellement centrés à mi-hauteur de la capsule et de la lentille, au repos comme pendant le glissé.

**Why this priority**: défaut perçu en permanence dans la zone du pouce.

**Independent Test**: capture d'écran agrandie : espace au-dessus et au-dessous du corps du texte égal à ±0,5 pt près.

**Acceptance Scenarios**:

1. **Given** le Dock au repos, **When** on mesure l'espace au-dessus et au-dessous des lettres dans la lentille, **Then** les deux sont égaux.
2. **Given** un glissé de la lentille, **When** elle passe sous un libellé, **Then** le libellé reste immobile et centré.

---

### User Story 3 - Initiale du prénom dans le Sceau (Priority: P2)

Dans l'en-tête d'Aujourd'hui, le Sceau montre l'initiale majuscule du prénom de l'utilisateur (« A » pour Alex, « É » pour élodie), en clair et en graisse moyenne, sur un fond net et contrasté, entourée de l'anneau de progression violet → magenta.

**Why this priority**: identité personnelle du Sceau ; le point actuel ne signifie rien pour l'utilisateur.

**Independent Test**: se connecter avec le prénom « alex » : le Sceau affiche « A » centré ; l'anneau garde sa progression (72 % sans prise du jour, 100 % après).

**Acceptance Scenarios**:

1. **Given** un prénom enregistré, **When** Aujourd'hui s'affiche, **Then** le Sceau montre sa première lettre en majuscule, centrée.
2. **Given** un prénom commençant par une lettre accentuée ou en minuscule, **When** le Sceau s'affiche, **Then** l'initiale est la majuscule correspondante (é → É).
3. **Given** aucun prénom disponible, **When** le Sceau s'affiche, **Then** il montre seulement son fond et son anneau, sans lettre ni point.
4. **Given** le prénom modifié puis retour sur Aujourd'hui, **When** l'écran reprend le focus, **Then** l'initiale est à jour.
5. **Given** VoiceOver, **When** le Sceau est parcouru, **Then** il reste annoncé « Profil, bouton » (l'initiale n'est pas lue séparément).

### Edge Cases

- Prénom avec espaces en tête ou caractère composé (emoji, lettre à diacritique combinée) : la première lettre visible est utilisée entière.
- Thème clair : fond du Sceau clair net, initiale foncée, anneau inchangé.
- Taille de texte système maximale : l'initiale reste contenue dans le disque central.
- Règle des 12 mots : l'initiale est un glyphe d'identité, pas un mot (comme ↻) ; le décompte d'Aujourd'hui reste à 8.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Les cartes MUST ne plus afficher de trait clair au sommet.
- **FR-002**: Le contour des cartes MUST être un trait fin uniforme : blanc à 8 % d'opacité en thème sombre, contour existant du thème clair en clair.
- **FR-003**: Le fond des cartes MUST rester translucide et légèrement flou (sombre) ou opaque avec « Réduire la transparence ».
- **FR-004**: Les libellés du Dock MUST être remontés de 5 points pour être centrés à mi-hauteur de la capsule, et ne MUST pas bouger pendant le glissé de la lentille.
- **FR-005**: Le Sceau MUST afficher l'initiale majuscule du prénom (première lettre visible, majuscule selon le français), en graisse moyenne, couleur d'encre principale du thème.
- **FR-006**: Sans prénom, le Sceau MUST n'afficher ni lettre ni point.
- **FR-007**: Le fond du Sceau MUST être opaque et contrasté (dégradé des molettes : nuit en sombre, blanc en clair), entouré de l'anneau de progression violet → magenta inchangé.
- **FR-008**: L'initiale MUST être rafraîchie à chaque retour sur Aujourd'hui.
- **FR-009**: Aucun mot ne MUST être ajouté à l'écran (budget d'Aujourd'hui inchangé : 8).

### Key Entities

- **Initiale** : dérivée du prénom du profil ; vide si pas de prénom.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 trait clair visible au sommet des cartes, sur les 2 thèmes.
- **SC-002**: Écart entre les marges haute et basse des libellés du Dock ≤ 0,5 pt sur capture agrandie.
- **SC-003**: Le Sceau affiche la bonne initiale dans 100 % des prénoms testés (minuscule, accent, espace en tête, composé).
- **SC-004**: Comparaison côte à côte avec la maquette : un relecteur juge cartes, Dock et Sceau conformes.
- **SC-005**: Aucune régression des scénarios automatisés 001–004.

## Assumptions

- La demande explicite de l'utilisateur prévaut sur le « liseré spéculaire » de DESIGN.md §2 et de la constitution II (3ᵉ couche) : la 3ᵉ couche devient le contour fin uniforme ; écart consigné dans le plan.
- Le contour discret s'applique à tous les verres dessinés par l'app (cartes, tuiles, rangées, Sceau, Dock iOS < 26) pour rester cohérent.
- La valeur 5 de rehaussement est celle mesurée par l'utilisateur sur iPhone ; elle reste un jeton ajustable.
- Le disque central du Sceau (≈ 27 pt) impose une taille d'initiale réduite par rapport au titre standard, dans la même famille et la même graisse.
