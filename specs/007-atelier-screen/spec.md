# Feature Specification: Écran Atelier — stations, défis et Mémoire

**Feature Branch**: `007-atelier-screen`

**Created**: 2026-10-30

**Status**: Draft

## Clarifications

### Session 2026-10-30

- Q1 : règle des 12 mots sur Atelier → A : Atelier exempté, comme la feuille Profil.

**Input**: User description: "Implémenter l'écran Atelier (2e onglet de la barre de navigation) conformément à DESIGN.md §6 et au prototype prise-prototype.html : remplacer AtelierPlaceholder par le véritable AtelierScreen ; en-tête Titre « Atelier » (Outfit 500, 40 pt) et Sceau de profil ouvrant la feuille Profil ; carrousel horizontal des 6 stations Souffle (285°), Silence (300°), Structure (320°), Rythme (335°), Intonation (350°), Impro (5°), cartes 146×172, rayon 34, anneau de progression conique, nombre de défis complétés, débloqué/verrouillé ; liste des défis de la station sélectionnée : rangées de 68 pt en verre fin, statut (coche/point/cadenas), titre court (≤ 5 mots), durée, le tap lance le défi ; section Mémoire : les 3 dernières prises avec date, rappel du sujet, mini-signature d'onde et score ; tests unitaires et tsc à 0 erreur."

**Sources de vérité** : DESIGN.md §1.3 (spectre des stations), §2 (teinte de verre des stations), §4 (haptiques Cran / Impact), §6 (Atelier) ; prototype `design-reference/prise-prototype.html` (données `stationsData`, `history`, règles de statut des défis) ; constitution I–V.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choisir une station et lancer un défi (Priority: P1)

Sur l'onglet Atelier, l'utilisateur voit le titre « Atelier », son Sceau, puis un carrousel horizontal de 6 stations colorées. Chaque station montre son nom, sa progression en anneau et le compte « défis faits / défis » (ex. « 2/4 »). Il touche une station débloquée : elle se met en évidence et la liste de ses défis apparaît dessous. Il touche le défi en cours : la prise démarre avec ce défi comme sujet et sa durée.

**Why this priority**: c'est la raison d'être de l'onglet — un parcours d'entraînement guidé au-delà du sujet du jour.

**Independent Test**: ouvrir Atelier, toucher « Structure », toucher le défi en cours : la prise s'ouvre avec ce titre et sa durée.

**Acceptance Scenarios**:

1. **Given** l'onglet Atelier, **When** il s'affiche, **Then** le titre « Atelier », le Sceau et les 6 stations dans l'ordre Souffle, Silence, Structure, Rythme, Intonation, Impro sont visibles (défilement horizontal), chacune dans sa teinte.
2. **Given** les stations, **When** l'utilisateur les regarde, **Then** chacune affiche son compte « faits/total » et un anneau rempli dans la même proportion, dans sa teinte.
3. **Given** une station débloquée non sélectionnée, **When** l'utilisateur la touche, **Then** elle devient sélectionnée (contour à sa teinte), un cran haptique est émis, et la liste montre ses défis sous l'intitulé de la station.
4. **Given** une station verrouillée, **When** l'utilisateur la touche, **Then** rien ne change à part un impact haptique « verrouillé » ; elle apparaît atténuée en permanence.
5. **Given** la liste des défis, **When** elle s'affiche, **Then** chaque défi montre son statut (fait = disque plein dégradé avec coche ; en cours = point magenta cerclé ; à venir = cercle vide atténué), son titre et sa durée en secondes.
6. **Given** le défi en cours ou un défi fait, **When** l'utilisateur le touche, **Then** la prise s'ouvre avec ce titre comme sujet et cette durée.
7. **Given** un défi à venir (après le défi en cours), **When** l'utilisateur le touche, **Then** seul un impact haptique « verrouillé » est émis.
8. **Given** la prise d'un défi en cours terminée, **When** l'utilisateur revient sur Atelier, **Then** ce défi est marqué fait, le suivant devient en cours, le compte et l'anneau de la station sont à jour.
9. **Given** la dernière station débloquée entièrement faite, **When** l'utilisateur revient sur Atelier, **Then** la station suivante est débloquée.

---

### User Story 2 - Retrouver ses dernières prises (Priority: P2)

Sous les défis, la section « Mémoire » liste les 3 dernières prises : date courte (« Hier », « 24 oct. »), rappel du sujet sur une ligne, mini-signature d'onde et score.

**Why this priority**: ancre la progression dans le temps ; secondaire au parcours de défis.

**Independent Test**: ouvrir Atelier, faire défiler : 3 cartes Mémoire, la plus récente en premier, chacune avec date, sujet tronqué, onde et score.

**Acceptance Scenarios**:

1. **Given** au moins 3 prises enregistrées, **When** Mémoire s'affiche, **Then** les 3 plus récentes apparaissent, de la plus récente à la plus ancienne.
2. **Given** un sujet long, **When** sa carte s'affiche, **Then** il tient sur une ligne, tronqué avec points de suspension.
3. **Given** une prise, **When** sa carte s'affiche, **Then** sa mini-signature d'onde est toujours la même pour cette prise (pas d'aléa à chaque affichage).
4. **Given** moins de 3 prises, **When** Mémoire s'affiche, **Then** seules celles-ci apparaissent ; sans prise, la section est absente.

---

### User Story 3 - Accéder au Profil depuis Atelier (Priority: P3)

Le Sceau de l'en-tête d'Atelier est le même que sur Aujourd'hui (initiale, anneau du jour) et ouvre la feuille Profil.

**Independent Test**: toucher le Sceau sur Atelier : la feuille Profil s'ouvre ; la fermer : retour sur Atelier.

**Acceptance Scenarios**:

1. **Given** Atelier, **When** l'utilisateur touche le Sceau, **Then** la feuille Profil s'ouvre ; à sa fermeture, Atelier est conservé (station sélectionnée et position de défilement).

### Edge Cases

- Retour de prise sans l'avoir terminée (abandon) : la progression ne change pas.
- Relancer un défi déjà fait : la prise s'ouvre, la progression ne change pas.
- Station entièrement faite : anneau plein, compte « n/n », plus de défi en cours (tous cochés, tous relançables).
- Thème clair : teintes des stations plus douces (DESIGN.md §2), contrastes respectés.
- Réduire la transparence : cartes et rangées en aplat.
- Taille de texte élevée : titres de défis et sujets tronqués sur une ligne, sans chevauchement de la durée ni du score.
- VoiceOver : station annoncée « Silence, 2 sur 4, sélectionnée » / « verrouillée » ; défi annoncé avec son statut et sa durée.
- Le Dock reste au-dessus du bas de la liste (dernière carte Mémoire non masquée).

## Requirements *(mandatory)*

### Functional Requirements

**En-tête (US3)**
- **FR-001**: L'en-tête MUST afficher « Atelier » en titre d'écran (taille titre L) et le Sceau à droite, identique à celui d'Aujourd'hui, ouvrant la feuille Profil.

**Stations (US1)**
- **FR-002**: L'écran MUST afficher 6 stations dans l'ordre Souffle, Silence, Structure, Rythme, Intonation, Impro, dans un carrousel horizontal ; teintes du spectre DESIGN.md §1.3 (285, 300, 320, 335, 350, 5).
- **FR-003**: Chaque carte de station MUST mesurer 146 × 172 pt, rayon 34, et montrer : un anneau de progression (proportion faits/total, à sa teinte), le compte « faits/total », le nom.
- **FR-004**: La station sélectionnée MUST porter un contour à sa teinte ; une seule station est sélectionnée.
- **FR-005**: Une station verrouillée MUST être atténuée et non sélectionnable (impact haptique « verrouillé ») ; une station débloquée sélectionnée émet un cran.
- **FR-006**: À l'ouverture, la station sélectionnée MUST être la dernière sélectionnée par l'utilisateur, sinon la première station débloquée non terminée.

**Défis (US1)**
- **FR-007**: Sous les stations, l'intitulé de la station sélectionnée puis ses défis MUST être listés en rangées de 68 pt en verre fin : statut, titre (≤ 5 mots), durée en secondes.
- **FR-008**: Statuts : les `faits` premiers défis sont « fait », le suivant « en cours », les autres « à venir » (atténués).
- **FR-009**: Toucher un défi fait ou en cours MUST lancer la prise avec son titre comme sujet et sa durée ; toucher un défi à venir MUST seulement émettre l'impact « verrouillé ».
- **FR-010**: Une prise terminée du défi en cours MUST le marquer fait ; quand la station devient complète, la station verrouillée suivante MUST être débloquée.
- **FR-011**: La progression des stations et la station sélectionnée MUST persister sur l'appareil entre deux lancements.

**Mémoire (US2)**
- **FR-012**: La section « Mémoire » MUST afficher au plus les 3 dernières prises, de la plus récente à la plus ancienne : date courte, sujet sur une ligne tronquée, mini-signature d'onde stable, score.
- **FR-013**: Sans prise, la section Mémoire MUST être absente.

**Transverses**
- **FR-014**: Atelier MUST être exempté de la règle des 12 mots (Q1 : A), comme la feuille Profil (002 FR-022) : catalogue parcouru volontairement ; aucun texte d'explication n'y est ajouté pour autant (titres, noms, durées, dates et scores uniquement).
- **FR-015**: Le bas du contenu MUST rester accessible au-dessus de la barre d'onglets.
- **FR-016**: Les libellés d'accessibilité MUST annoncer station (nom, progression, sélection ou verrou) et défi (titre, statut, durée).

### Key Entities

- **Station** : nom, teinte (degrés), défis (titre, durée en secondes), nombre de défis faits, verrouillée ou non.
- **Défi** : titre (≤ 5 mots), durée ; statut dérivé (fait / en cours / à venir).
- **Prise passée** : date, sujet, score (0–100), graine de signature d'onde.
- **Progression Atelier** : défis faits par station, stations débloquées, station sélectionnée.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Depuis l'ouverture d'Atelier, un utilisateur lance le défi en cours d'une station en 2 touchers au plus.
- **SC-002**: Comptes et anneaux de 100 % des stations correspondent à la progression enregistrée, y compris après relancement de l'app.
- **SC-003**: 100 % des touchers sur une station verrouillée ou un défi à venir ne changent rien d'autre que le retour haptique.
- **SC-004**: La signature d'onde d'une prise est identique sur 10 affichages successifs.
- **SC-005**: Comparaison côte à côte avec le prototype : un relecteur juge en-tête, stations, défis et Mémoire conformes.
- **SC-006**: Aucune régression des scénarios automatisés 001–006.

## Assumptions

- Données de départ = celles du prototype, enregistrées localement (même choix que 002 FR-016) : Souffle 3/3, Silence 2/4, Structure 1/4, Rythme 0/3 débloquées ; Intonation et Impro verrouillées ; station sélectionnée initiale = Silence ; Mémoire = les 3 prises du prototype (Hier 84, 24 oct. 79, 22 oct. 71) tant que l'écran Prise ne produit pas de score réel.
- Titres et durées des défis = ceux du prototype (ex. Silence : « Trois silences de 2 s » 60 s, « Zéro « euh » en 60 s » 60 s, « Pause avant la chute » 90 s, « Le silence qui conclut » 90 s).
- « Terminer » sur l'écran Prise actuel vaut prise terminée ; quitter autrement vaut abandon.
- Le défi « Découvrir PREP » lance une prise comme les autres ; la feuille Méthode PREP (DESIGN.md §5) est hors périmètre.
- Toucher une carte Mémoire n'ouvre rien pour l'instant (l'écran Retour est hors périmètre).
- Règle de déverrouillage : quand une station est complète, la station verrouillée suivante dans l'ordre devient disponible.
