# Feature Specification: Écran Aujourd'hui, Sceau profil et Floating Glass Dock

**Feature Branch**: `002-aujourdhui-dock-profil`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Implémenter l'écran Aujourd'hui avec le sujet, les deux molettes, le Sceau de profil modale et le Floating Glass Dock selon DESIGN.md"

**Sources de vérité**: `DESIGN.md` §0 (principes), §4 (haptique), §5.4 (Dock), §5.5 (Sceau + feuille Profil), §6 (écran Aujourd'hui, molette) et `design-reference/prise-prototype.html` (écran `sujet`, dock, feuille `profil`). S'appuie sur les fondations livrées par `001-design-foundations-seuil` (tokens, verre, Onde, feuille, haptique, session, profil local).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Préparer la prise du jour en un coup d'œil (Priority: P1)

Après le Seuil (ou à chaque relance avec session), l'utilisateur arrive sur Aujourd'hui. Il voit le logo, son Sceau, le libellé « Aujourd'hui » avec un bouton ↻, le sujet du jour en grand, deux molettes de verre — Durée (1 : 00 / 2 : 00 / 3 : 00) et Niveau (1 à 5) — et l'Onde dans la zone du pouce. Un toucher sur ↻ propose un autre sujet ; un toucher sur une molette passe au cran suivant, l'aiguille tourne avec un léger dépassement ; un toucher sur l'Onde lance la prise.

**Why this priority**: C'est l'écran d'accueil quotidien et le point de départ de toute prise ; il remplace l'écran temporaire livré en 001.

**Independent Test**: Avec une session existante, lancer l'app : Aujourd'hui s'affiche ; changer de sujet, faire tourner chaque molette sur un cycle complet, relancer l'app et retrouver durée et niveau choisis ; toucher l'Onde et vérifier l'ouverture de la destination « prise ».

**Acceptance Scenarios**:

1. **Given** une session valide, **When** l'écran Aujourd'hui apparaît, **Then** il entre en fondu + glissement (souffle) et affiche, de haut en bas : logo + Sceau, « Aujourd'hui » + ↻, le sujet (33/500, équilibré sur plusieurs lignes), puis en bas les deux molettes côte à côte et l'Onde (taille 140).
2. **Given** le sujet affiché, **When** l'utilisateur touche ↻, **Then** le sujet suivant de la liste apparaît en fondu, un effleurement haptique est émis, et la liste boucle après le dernier sujet.
3. **Given** la molette Durée sur 2 : 00, **When** l'utilisateur la touche trois fois, **Then** elle passe à 3 : 00, 1 : 00 puis 2 : 00 ; à chaque cran l'anneau de progression et l'aiguille avancent avec le ressort « geste » et un cran haptique est émis.
4. **Given** la molette Niveau sur 3, **When** l'utilisateur la touche, **Then** elle passe à 4 (… 5 puis 1) avec le même retour visuel et haptique.
5. **Given** un premier lancement, **When** Aujourd'hui s'affiche, **Then** les molettes affichent les valeurs par défaut 2 : 00 et 3 ; **Given** des réglages Durée = 3 : 00 et Niveau = 4, **When** l'app est relancée, **Then** les molettes affichent 3 : 00 et 4.
6. **Given** l'écran Aujourd'hui, **When** l'utilisateur touche l'Onde, **Then** un impact haptique est émis et l'application ouvre la destination « prise » avec le sujet, la durée et le niveau courants.

---

### User Story 2 - Naviguer entre Aujourd'hui et Atelier par le Dock (Priority: P1)

Une capsule de verre flottante, centrée en bas de l'écran, porte deux onglets : « Aujourd'hui » et « Atelier ». L'onglet actif est surligné par une pilule qui glisse d'un onglet à l'autre avec un léger dépassement. Le Dock est absent du Splash, du Seuil et de la prise.

**Why this priority**: C'est la navigation principale de l'app (constitution IV) ; sans lui, l'Atelier et les écrans à venir ne sont pas atteignables.

**Independent Test**: Depuis Aujourd'hui, toucher « Atelier » puis « Aujourd'hui » ; vérifier le glissement de l'indicateur, l'haptique, et l'absence du Dock sur Splash, Seuil et prise.

**Acceptance Scenarios**:

1. **Given** Aujourd'hui affiché, **When** on observe le bas de l'écran, **Then** le Dock (248 × 60, rayon 30, verre épais) est centré à 26 pt au-dessus du bord bas sûr, avec « Aujourd'hui » actif (`ink`) et « Atelier » inactif (`ink2`).
2. **Given** le Dock, **When** l'utilisateur touche « Atelier », **Then** l'indicateur (119 × 50, rayon 25) glisse sous « Atelier » avec dépassement, un effleurement haptique est émis et l'écran Atelier s'affiche.
3. **Given** un onglet déjà actif, **When** l'utilisateur le touche de nouveau, **Then** rien ne se passe (ni haptique ni rechargement).
4. **Given** l'utilisateur lance une prise, **When** la destination « prise » s'ouvre, **Then** le Dock disparaît en fondu de 300 ms ; il réapparaît en fondu au retour sur un onglet.
5. **Given** un contenu qui défile sous le Dock, **When** on atteint le bas, **Then** le dernier élément reste entièrement visible au-dessus du Dock.

---

### User Story 3 - Consulter son empreinte et ses réglages via le Sceau (Priority: P2)

En haut à droite, le Sceau (bouton rond de verre 42 pt) montre un anneau violet → magenta ouvert à 72 % tant que la prise du jour n'est pas faite, fermé à 100 % une fois faite, et un point magenta décalé. Un toucher ouvre la feuille Profil : poignée, Onde « empreinte » au repos, prénom, « Empreinte vocale », trois dalles de statistiques (Série, Analysées, Tics), la semaine en 7 pastilles, les réglages (Face ID, Coach haptique, Thème) et « Se déconnecter ».

**Why this priority**: Donne accès aux réglages et à la déconnexion, et rend visible la progression ; utile mais non bloquant pour s'entraîner.

**Independent Test**: Toucher le Sceau, vérifier le contenu de la feuille, basculer chaque réglage, fermer par le voile et par glissé vers le bas, relancer l'app et retrouver les réglages ; se déconnecter et arriver sur le Seuil.

**Acceptance Scenarios**:

1. **Given** aucune prise aujourd'hui, **When** Aujourd'hui s'affiche, **Then** l'anneau du Sceau couvre 72 % du cercle (reste en `track`) ; **Given** une prise faite aujourd'hui, **Then** il couvre 100 %.
2. **Given** le Sceau, **When** l'utilisateur le touche, **Then** un effleurement est émis et la feuille Profil (verre épais, haut 58, marges 8, rayon 44) monte avec le ressort « souffle » sur un voile.
3. **Given** la feuille ouverte, **When** l'utilisateur touche le voile ou glisse la feuille vers le bas au-delà d'un seuil, **Then** la feuille se ferme.
4. **Given** la feuille, **When** on l'observe, **Then** elle affiche dans l'ordre : poignée 36 × 5, Onde 120 au repos, prénom (28/500), « Empreinte vocale » (14, `ink2`), 3 dalles (rayon 24 ; valeur 24/500 + libellé 12), 7 pastilles de 30 pt (faite = dégradé violet → magenta ; à faire = contour 2 pt magenta) avec l'initiale du jour, le groupe de réglages (rayon 24, séparateurs fins), puis « Se déconnecter » en magenta.
5. **Given** l'interrupteur Face ID, **When** l'utilisateur le touche, **Then** il bascule (48 × 29, magenta quand actif) avec un cran haptique ; la préférence persiste.
6. **Given** l'interrupteur Coach haptique, **When** l'utilisateur le touche, **Then** il bascule avec un cran haptique ; la préférence persiste.
7. **Given** la rangée Thème affichant « Sombre », **When** l'utilisateur la touche, **Then** l'app passe immédiatement en Clair (et inversement), un cran haptique est émis, et la préférence persiste.
8. **Given** « Se déconnecter », **When** l'utilisateur la touche, **Then** la session est effacée, la feuille se ferme et le Seuil s'affiche (sans Dock).

---

### Edge Cases

- **Prénom absent** (profil effacé) : la feuille affiche l'empreinte sans prénom ; aucune erreur.
- **Aucun historique de prise** : les dalles affichent `0 j`, `0 h 00`, `—` et les 7 pastilles sont « à faire ».
- **Sujet très long** : il occupe au plus 5 lignes ; au-delà, la taille du texte est réduite pour ne pas déborder sur les molettes.
- **Petit écran** (hauteur < 700 pt) : l'espace entre sujet et molettes se réduit en priorité ; molettes, Onde et Dock restent entièrement visibles et l'Onde reste dans les 40 % bas.
- **Face ID activé mais biométrie indisponible** : l'interrupteur reste désactivé (non activable) avec opacité réduite.
- **Toucher rapide répété sur une molette** : chaque toucher avance d'un cran ; l'aiguille rattrape la position finale sans saut.
- **Toucher pendant l'ouverture/fermeture de la feuille** : ignoré tant que l'animation n'est pas terminée.
- **Réduire les animations** : pas de dépassement de l'indicateur du Dock ni de l'aiguille ; fondus conservés.
- **Changement de jour** pendant que l'app est ouverte : l'état « prise du jour faite » et la semaine se recalculent au retour au premier plan.

## Requirements *(mandatory)*

### Functional Requirements

**Écran Aujourd'hui**

- **FR-001**: L'écran MUST afficher, de haut en bas : en-tête (logo 22 + « prise » 20/500 à gauche, Sceau à droite), bloc sujet (libellé « Aujourd'hui » 14 `ink2` + bouton ↻ rond 34 pt en verre, puis sujet 33/500 interligne 1.14, équilibré), espace flexible, rangée de deux molettes (gap 12), zone Onde (hauteur 210, Onde 140 centrée).
- **FR-002**: Le sujet du jour MUST être tiré d'une liste locale de sujets ; ↻ MUST passer au sujet suivant (boucle) avec un effleurement haptique. Le sujet courant MUST être le même toute la journée tant que l'utilisateur ne le change pas.
- **FR-003**: Chaque molette MUST être une carte de verre fin (hauteur 104, rayon 34) avec à gauche un libellé 13 `ink2` et une valeur 28/500, et à droite un cadran de 58 pt : anneau de progression démarrant à 220° et parcourant au plus 78 % du cercle (violet → magenta, reste `track`), disque intérieur, aiguille 2 × 9 pt qui tourne au cran avec le ressort « geste ».
- **FR-004**: La molette Durée MUST proposer 1 : 00, 2 : 00, 3 : 00 (chiffres à chasse fixe) ; la molette Niveau MUST proposer 1 à 5 ; un toucher MUST avancer d'un cran en boucle avec un cran haptique.
- **FR-005**: Durée et Niveau MUST persister localement entre deux lancements ; valeurs par défaut **2 : 00 et 3**. Le stockage MUST passer par un point d'extension remplaçable par une synchronisation distante ultérieure sans modifier l'écran.
- **FR-006**: Un toucher sur l'Onde MUST émettre un impact haptique et ouvrir la destination « prise » en lui transmettant sujet, durée et niveau.
- **FR-007**: L'écran MUST afficher au maximum 12 mots visibles, sujet exclu (constitution I) ; l'Onde MUST être annoncée « Démarrer la prise » par le lecteur d'écran.

**Floating Glass Dock**

- **FR-008**: Le Dock MUST être une capsule de verre épais centrée, 248 × 60, rayon 30, padding 5, posée à 26 pt du bas de la zone sûre, avec ombre et liseré haut (DESIGN.md §5.4).
- **FR-009**: Le Dock MUST porter deux onglets « Aujourd'hui » et « Atelier » (15/500, actif `ink`, inactif `ink2`) et un indicateur 119 × 50 rayon 25 `tabOn` qui glisse vers l'onglet actif avec le ressort « geste ».
- **FR-010**: Toucher un onglet inactif MUST émettre un effleurement et afficher l'écran correspondant ; toucher l'onglet actif MUST être sans effet.
- **FR-011**: Le Dock MUST être visible uniquement sur Aujourd'hui et Atelier ; il MUST disparaître en fondu de 300 ms à l'ouverture de la prise (et rester absent du Splash et du Seuil).
- **FR-012**: Tout contenu défilant sous le Dock MUST réserver une marge basse de 110 pt.

**Sceau et feuille Profil**

- **FR-013**: Le Sceau MUST être un bouton rond de verre fin de 42 pt (cible tactile ≥ 44 pt) avec un anneau intérieur (retrait 4, épaisseur ≈ 18 %) en dégradé violet → magenta couvrant 72 % sans prise du jour et 100 % avec, et un point magenta de 10 pt décalé de (+2, +2).
- **FR-014**: Le Sceau MUST ouvrir la feuille Profil (verre épais, haut 58, marges 8, rayon 44, entrée « souffle ») ; la feuille MUST se fermer au toucher du voile et au glissé vers le bas.
- **FR-015**: La feuille MUST afficher le contenu et l'ordre de US3-AS4, avec l'Onde en état repos à la taille 120 et le prénom du profil local.
- **FR-016**: Les trois dalles MUST afficher la Série (jours consécutifs avec au moins une prise), le temps Analysé (somme des durées de prise, format « 4 h 18 ») et l'évolution des Tics (variation en % entre la première et la dernière semaine de prises). Tant que la prise n'existe pas, ces valeurs MUST provenir d'un enregistrement local de statistiques initialisé au premier lancement avec les valeurs du prototype (**14 j · 4 h 18 · −62 %**, semaine : 6 jours faits sur 7, aujourd'hui à faire) ; cet enregistrement MUST passer par le même point d'extension que FR-005 pour être remplacé plus tard par l'historique réel ou une source distante.
- **FR-017**: La semaine MUST afficher 7 pastilles du lundi au dimanche de la semaine courante (initiales L M M J V S D), « faite » si une prise existe ce jour-là.
- **FR-018**: L'interrupteur Face ID MUST enregistrer la préférence « exiger Face ID à l'ouverture » ; lorsqu'elle est active et la biométrie disponible, l'app MUST demander Face ID après le Splash avant d'afficher Aujourd'hui ; un échec ou une annulation MUST mener au Seuil.
- **FR-019**: L'interrupteur Coach haptique MUST enregistrer la préférence (utilisée par la prise) ; défaut activé.
- **FR-020**: La rangée Thème MUST basculer entre Sombre et Clair et afficher le thème courant en `ink2` ; le changement MUST s'appliquer immédiatement et persister.
- **FR-021**: « Se déconnecter » MUST effacer la session (le profil local est conservé), fermer la feuille et afficher le Seuil.
- **FR-022**: La feuille Profil, ouverte volontairement par un toucher sur le Sceau, MUST être traitée comme du texte à la demande (exception « feuille de verre » de la constitution I) : elle peut afficher ses métriques, la semaine et les réglages au-delà de 12 mots. Aucun texte d'explication n'y est autorisé (libellés et valeurs uniquement). La règle des ≤ 12 mots MUST continuer de s'appliquer à l'écran Aujourd'hui sous-jacent.

**Transverse**

- **FR-023**: Les actions principales (Onde, molettes, Dock) MUST se trouver dans les 40 % bas de l'écran (constitution IV).
- **FR-024**: Toutes les animations (entrée d'écran, aiguilles, indicateur, feuille, anneau du Sceau) MUST rester fluides à la fréquence native et respecter « Réduire les animations ».
- **FR-025**: Toutes les valeurs visuelles MUST provenir du catalogue de tokens existant, complété si nécessaire depuis DESIGN.md uniquement.

### Key Entities

- **Sujet** : texte d'un sujet de prise ; liste locale ordonnée ; index du sujet du jour + date de tirage.
- **Réglages de prise** : durée (60 / 120 / 180 s) et niveau (1–5) ; persistants.
- **Statistiques de profil** : série (jours), temps analysé (minutes), évolution des tics (%), jours faits de la semaine, prise du jour faite ; initialisées avec les valeurs du prototype, persistantes.
- **Préférences** : Face ID à l'ouverture (booléen, défaut désactivé), Coach haptique (booléen, défaut activé), thème (existant depuis 001).
- **Prise (résumé)** : date, durée réelle, nombre de tics — seule la lecture est concernée ici ; source des dalles, de la semaine et de l'état du Sceau.
- **Onglet actif** : Aujourd'hui ou Atelier.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Depuis Aujourd'hui, l'utilisateur lance une prise avec les réglages voulus en ≤ 3 touchers (molette(s) puis Onde) et en moins de 5 s.
- **SC-002**: Aujourd'hui affiche au plus 12 mots visibles hors sujet, dans les deux thèmes.
- **SC-003**: 100 % des touchers sur molette, onglet, Sceau et réglage produisent le retour haptique prévu par DESIGN.md §4.
- **SC-004**: Les réglages (durée, niveau, Face ID, coach, thème) sont retrouvés à l'identique après relance dans 100 % des cas.
- **SC-005**: Le changement d'onglet et l'ouverture de la feuille Profil démarrent en moins de 100 ms après le toucher, sans saccade perceptible.
- **SC-006**: Placés à côté du prototype aux mêmes dimensions, Aujourd'hui, le Dock, le Sceau et la feuille Profil sont jugés conformes par le porteur du design dans les deux thèmes.
- **SC-007**: Sur un écran de 667 pt de haut, aucun élément interactif n'est tronqué ni masqué par le Dock.

## Assumptions

- **Écran Atelier** : non livré ici ; l'onglet ouvre un écran temporaire minimal (fond + titre « Atelier ») remplacé par sa propre spécification.
- **Destination « prise »** : non livrée ici ; le toucher de l'Onde ouvre un écran temporaire minimal (sans Dock) qui permet de revenir, et transmet sujet / durée / niveau.
- **Sujets** : les 5 sujets du prototype constituent la liste initiale ; le niveau n'influence pas le choix du sujet dans cette fonctionnalité.
- **« Aujourd'hui » du sujet** : nouveau sujet automatiquement au premier lancement d'une nouvelle journée (heure locale) si l'utilisateur ne l'a pas changé.
- **Historique des prises** : aucune prise n'est créée par cette fonctionnalité ; les dalles, la semaine et l'état du Sceau lisent l'enregistrement local de statistiques de démonstration (FR-016).
- **Stockage** : local sur l'appareil dans cette fonctionnalité ; la synchronisation distante (Supabase) est reportée et se branchera sur le point d'extension de FR-005 / FR-016.
- **Troisième dalle** : « Tics » (DESIGN.md §5.5), et non « Niveau » — le niveau reste porté par sa molette.
- **Libellé ↻** : glyphe sans texte (0 mot), annoncé « Autre sujet » au lecteur d'écran.
- **Semaine** : commence le lundi (usage français).
- **Glissé de fermeture** : seuil de 25 % de la hauteur de la feuille ou vitesse de glissé rapide.
- **Hors périmètre** : écrans Prise, Retour et Atelier réels, Live Activity / Dynamic Island, défis personnalisés (« Défi · 1:00 »), Capsules PREP, Partition.
