# Feature Specification: Navigation native Liquid Glass et saisie clavier sans blocage

**Feature Branch**: `004-native-nav-input-fix`

**Created**: 2026-10-29

**Status**: Draft

## Clarifications

### Session 2026-10-29

- Q1 : sans Liquid Glass (iOS < 26) → B : Dock 003 dessiné par l'app conservé.
- Q2 : feuilles e-mail / code du Seuil → A : feuilles système.
- Q3 : onglets → B : libellé seul, sans symbole.

**Input**: User description: "Intégrer React Navigation avec Liquid Glass 100% natif et corriger le timeout RemoteTextInput"

**Constat (état actuel, livré par 001–003)**:
- **Navigation** : les écrans (Seuil, verrou Face ID, onglets, Prise) sont enchaînés par un aiguillage maison ; aucun geste système (retour par glissé, fermeture d'une feuille par glissé natif), aucune intégration avec l'accessibilité de navigation d'iOS.
- **Dock et feuilles** : le Dock (capsule + lentille glissable) et les feuilles (Profil, e-mail, code) sont des imitations dessinées par l'app. Sur iOS 26, même avec le matériau natif, ils ne se comportent pas comme les barres d'onglets et feuilles du système (lentille système, réfraction de la barre, détentes de feuille, adaptation au clavier).
- **Saisie** : à l'ouverture de la feuille e-mail puis du code, iOS journalise des dépassements de délai de la session de saisie à distance (« RemoteTextInput … timeout ») ; le clavier apparaît en retard, ne s'ouvre pas ou les premières frappes sont perdues. Le champ demande le focus pendant que la feuille est encore hors écran et en mouvement, et le reçoit deux fois (ouverture automatique + rappel différé).

**Sources de vérité** : `DESIGN.md` §2 (« Sur iOS 26+, préférer les matériaux natifs Liquid Glass si exposés »), §5.4 (Dock), §5.5 (feuille Profil), §6 (Seuil) ; constitution I–V ; 003 (lentille glissable, thème en direct, mode verre).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Saisir e-mail et code sans attente clavier (Priority: P1)

Au Seuil, l'utilisateur touche « Utiliser un e-mail » : la feuille monte et le clavier e-mail est prêt dès qu'elle est posée ; la première lettre tapée s'affiche. Après « Recevoir le code », le clavier numérique remplace le clavier e-mail sans se refermer ni clignoter, et le code proposé par iOS au-dessus du clavier remplit les 6 cases.

**Why this priority**: c'est un blocage d'entrée : si le clavier n'apparaît pas ou perd des frappes, l'utilisateur ne peut pas franchir le Seuil.

**Independent Test**: sur iPhone et simulateur, ouvrir 10 fois de suite la feuille e-mail puis passer au code : clavier présent à chaque fois, aucune frappe perdue, aucun dépassement de délai de session de saisie dans les journaux.

**Acceptance Scenarios**:

1. **Given** le Seuil, **When** l'utilisateur touche « Utiliser un e-mail », **Then** le clavier e-mail est affiché au plus tard 300 ms après que la feuille s'est posée, et une frappe immédiate apparaît dans le champ.
2. **Given** la feuille e-mail ouverte, **When** l'utilisateur touche « Recevoir le code » et l'envoi réussit, **Then** le clavier numérique remplace le clavier e-mail sans phase où aucun clavier n'est visible plus de 300 ms.
3. **Given** « Code envoyé », **When** l'utilisateur touche n'importe quelle case, **Then** le clavier numérique reste ou revient sans délai perceptible.
4. **Given** « Code envoyé », **When** iOS propose le code au-dessus du clavier ou l'utilisateur colle 6 chiffres, **Then** les 6 cases se remplissent d'un coup.
5. **Given** une feuille de saisie ouverte, **When** l'utilisateur la ferme (glissé, toucher hors feuille), **Then** le clavier se ferme avec elle et aucun champ masqué ne garde le focus.
6. **Given** l'app passée en arrière-plan pendant la saisie, **When** l'utilisateur revient, **Then** le champ actif reprend le focus une seule fois, sans redemande en boucle.

---

### User Story 2 - Barre d'onglets système en Liquid Glass (Priority: P1)

Sur Aujourd'hui et Atelier, la navigation entre onglets est la barre d'onglets du système : sur iOS 26, capsule flottante en Liquid Glass natif avec sa lentille que l'on fait glisser au doigt (le comportement voulu en 003 Q1 : C, fourni par le système). Elle se rétracte pendant la Prise et réapparaît au retour. L'onglet actif est conservé quand on ouvre puis ferme la Prise ou le Profil.

**Why this priority**: c'est le cœur de la demande « 100 % natif » : fidélité exacte au matériau et aux gestes d'iOS, accessibilité système (VoiceOver, Contrôle de sélection, taille de texte) sans réimplémentation.

**Independent Test**: sur iPhone iOS 26, comparer la barre d'onglets à celle d'une app système (Musique, Photos) : même matériau, même lentille, même retour haptique ; passer d'un onglet à l'autre par toucher et par glissé.

**Acceptance Scenarios**:

1. **Given** Aujourd'hui, **When** l'utilisateur touche « Atelier », **Then** Atelier s'affiche et la barre signale l'onglet actif avec l'indicateur système.
2. **Given** iOS 26, **When** l'utilisateur fait glisser l'indicateur d'un onglet à l'autre, **Then** il suit le doigt avec l'effet de lentille du système et l'onglet sous le doigt au relâchement devient actif.
3. **Given** un onglet actif, **When** l'utilisateur lance une Prise puis la termine, **Then** la barre est absente pendant la Prise et le même onglet est affiché au retour.
4. **Given** VoiceOver actif, **When** l'utilisateur parcourt la barre, **Then** chaque onglet est annoncé comme onglet, avec son état sélectionné et sa position (« 1 sur 2 »).
5. **Given** l'apparence d'iOS change (Thème = Système), **When** la barre est visible, **Then** elle adopte le nouveau thème en moins d'une seconde, comme le reste de l'app.
6. **Given** un appareil sans Liquid Glass, **When** l'app s'affiche, **Then** le Dock 003 dessiné par l'app est conservé (capsule, lentille glissable, repli recette / opaque) — Q1 : B.

---

### User Story 3 - Écrans et feuilles enchaînés par la navigation système (Priority: P2)

Toutes les transitions de l'app passent par la navigation du système : Splash → Seuil ou verrou Face ID → onglets ; la Prise s'ouvre plein écran au-dessus des onglets ; la feuille Profil est une feuille système (détentes, fermeture par glissé, matériau Liquid Glass sur iOS 26). Un utilisateur connecté ne peut pas revenir au Seuil par un geste de retour ; un utilisateur déconnecté ne peut pas atteindre les onglets.

**Why this priority**: indispensable pour que les feuilles et la Prise bénéficient du matériau et des gestes natifs, mais l'app reste utilisable si seule la barre d'onglets (US2) est livrée.

**Independent Test**: parcourir tous les chemins (premier lancement, relancement connecté, verrou Face ID réussi/échoué, Prise, Profil, déconnexion) et vérifier qu'aucun geste de retour ne mène à un écran interdit.

**Acceptance Scenarios**:

1. **Given** un utilisateur connecté au relancement, **When** le Splash se termine, **Then** Aujourd'hui s'affiche (ou le verrou Face ID s'il est activé), sans passage visible par le Seuil.
2. **Given** les onglets, **When** l'utilisateur fait un glissé de retour depuis le bord gauche, **Then** rien ne se passe (aucun retour au Seuil ni au Splash).
3. **Given** Aujourd'hui, **When** l'utilisateur touche le Sceau, **Then** la feuille Profil monte comme une feuille système, se ferme par glissé vers le bas ou toucher hors feuille, et le Sceau se met à jour à la fermeture.
4. **Given** la feuille Profil, **When** l'utilisateur touche « Se déconnecter », **Then** la feuille se ferme, la session est fermée et le Seuil s'affiche sans possibilité de revenir aux onglets par un geste.
5. **Given** la Prise ouverte, **When** l'utilisateur tente un glissé de fermeture, **Then** la Prise ne se ferme que par son action de fin (pas de fermeture accidentelle pendant la prise de parole).
6. **Given** le verrou Face ID, **When** l'authentification échoue ou est annulée, **Then** le Seuil s'affiche et le verrou n'est pas atteignable par un geste de retour.
7. **Given** les feuilles e-mail et code du Seuil, **When** elles s'affichent, **Then** ce sont des feuilles système (hauteur adaptée au contenu, adaptation native au clavier, matériau Liquid Glass sur iOS 26+) — Q2 : A.

---

### Edge Cases

- Mode Avion pendant la feuille code : le clavier reste ouvert, seule l'erreur réseau du Seuil apparaît.
- Rotation ou multitâche (iPad, Stage Manager) : la barre et les feuilles se réarrangent sans perdre l'onglet ni le texte saisi.
- Taille de texte maximale (Dynamic Type) : les libellés d'onglets restent lisibles ; la barre système applique son propre agrandissement (appui long).
- Réduire la transparence : la barre et les feuilles système deviennent opaques d'elles-mêmes ; les surfaces dessinées par l'app suivent le mode opaque de 003.
- Réduire les animations : transitions système en fondu, sans étirement de lentille.
- Ouverture du Profil pendant qu'une transition d'onglet est en cours : la feuille s'ouvre une seule fois.
- Double toucher rapide sur « Recevoir le code » : un seul passage au code, un seul focus.
- Fermeture de la feuille e-mail pendant que le clavier s'ouvre : aucun clavier orphelin ne reste à l'écran.
- Session expirée côté service pendant que l'app est ouverte : retour au Seuil, onglets non atteignables par retour.
- Règle des 12 mots : la barre d'onglets n'ajoute aucun mot (2 libellés existants).

## Requirements *(mandatory)*

### Functional Requirements

**Saisie sans blocage (US1)**

- **FR-001**: Un champ de saisie MUST demander le focus une seule fois par apparition, et seulement lorsqu'il est affiché à sa position finale (feuille posée, écran au premier plan).
- **FR-002**: Le passage e-mail → code MUST transférer le focus du champ e-mail au champ code sans fermeture intermédiaire du clavier visible plus de 300 ms.
- **FR-003**: Toucher une case du code MUST donner le focus au champ code sans redemande si le champ l'a déjà.
- **FR-004**: La fermeture d'une feuille de saisie MUST retirer le focus et fermer le clavier avant la fin de l'animation de fermeture.
- **FR-005**: Au retour au premier plan, le champ actif MUST être refocalisé au plus une fois.
- **FR-006**: Le remplissage automatique du code proposé par iOS et le collage de 6 chiffres MUST rester fonctionnels (acquis 003).
- **FR-007**: Aucun dépassement de délai de session de saisie à distance ne MUST être journalisé par iOS au cours des scénarios US1 sur appareil réel.

**Barre d'onglets système (US2)**

- **FR-008**: La navigation entre Aujourd'hui et Atelier MUST utiliser la barre d'onglets du système, avec les deux libellés existants.
- **FR-009**: Sur iOS 26+, la barre MUST présenter le matériau Liquid Glass et la lentille glissable du système, sans dessin propre à l'app.
- **FR-010**: Sur appareil sans Liquid Glass, la navigation entre onglets MUST utiliser le Dock 003 dessiné par l'app (mêmes règles : absent pendant la Prise, onglet conservé, thème, haptique).
- **FR-011**: La barre MUST être absente pendant la Prise et l'onglet actif MUST être conservé à travers Prise et Profil.
- **FR-012**: Un changement d'onglet MUST émettre l'effleurement haptique (constitution V), sans doubler celui du système.
- **FR-013**: Chaque onglet MUST porter le libellé seul, sans symbole, comme le Dock de DESIGN.md §5.4 — Q3 : B.
- **FR-014**: La barre MUST suivre le thème actif (Système / Sombre / Clair) en moins d'une seconde.

**Navigation système (US3)**

- **FR-015**: Les transitions Splash, Seuil, verrou Face ID, onglets et Prise MUST être gérées par la navigation du système, avec les mêmes règles d'aiguillage qu'en 002 (connecté, verrouillé, déconnecté).
- **FR-016**: Aucun geste de retour MUST mener d'un écran connecté au Seuil, au Splash ou au verrou, ni d'un écran déconnecté aux onglets.
- **FR-017**: La Prise MUST s'ouvrir plein écran au-dessus des onglets et ne MUST se fermer que par son action de fin.
- **FR-018**: La feuille Profil MUST être une feuille système (fermeture par glissé et toucher hors feuille, matériau Liquid Glass sur iOS 26+), avec son contenu et ses métriques inchangés (002 FR-022).
- **FR-019**: La fermeture de la feuille Profil MUST rafraîchir le Sceau ; « Se déconnecter » MUST fermer la feuille, la session (côté service, acquis 003) et mener au Seuil.
- **FR-020**: Les feuilles e-mail et code du Seuil MUST être des feuilles système ajustées au contenu ; le champ ne MUST demander le focus qu'une fois la feuille posée (FR-001).

**Transverses**

- **FR-021**: Aucun écran ne MUST dépasser 12 mots visibles ; la navigation n'ajoute ni titre d'en-tête ni bouton retour visible.
- **FR-022**: Les surfaces non navigationnelles (molettes, dalles, boutons) MUST conserver le mode verre de 003 (natif / recette / opaque).
- **FR-023**: Réduire les animations et Réduire la transparence MUST être respectés par toutes les transitions et barres.

### Key Entities

- **Route racine** : Splash, Seuil, Verrou, Onglets, Prise ; règles d'accès selon session et verrou (002 data-model RootRoute).
- **Onglet** : Aujourd'hui, Atelier ; libellé, état sélectionné, onglet actif conservé.
- **Feuille** : Profil, e-mail et code (toutes système) ; état ouvert/fermé, champ focalisé.
- **Focus de saisie** : champ actif, nombre de demandes par apparition (≤ 1), état du clavier.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Sur 10 ouvertures consécutives de la feuille e-mail, le clavier est prêt ≤ 300 ms après la pose de la feuille 10 fois sur 10, et la première frappe est conservée 10 fois sur 10.
- **SC-002**: Le passage e-mail → code ne montre jamais l'écran sans clavier plus de 300 ms.
- **SC-003**: Zéro dépassement de délai de session de saisie dans les journaux iOS sur le parcours Seuil complet (appareil réel).
- **SC-004**: Sur iOS 26, un testeur ne distingue pas la barre d'onglets de celle d'une app système (matériau, lentille, haptique) dans 4 essais sur 5.
- **SC-005**: 100 % des chemins de navigation (premier lancement, relancement, verrou réussi/échoué, Prise, Profil, déconnexion) mènent au bon écran, et 0 geste de retour atteint un écran interdit.
- **SC-006**: L'onglet actif est conservé dans 100 % des ouvertures/fermetures de Prise et de Profil.
- **SC-007**: VoiceOver annonce les 2 onglets avec rôle, état et position.
- **SC-008**: Aucune régression : tous les scénarios 001–003 automatisés restent verts.

## Assumptions

- « React Navigation » est la bibliothèque de navigation retenue par l'utilisateur ; « 100 % natif » désigne les conteneurs système (pile native, barre d'onglets système, feuilles système), pas une reproduction dessinée.
- La lentille glissable de 003 (Q1 : C) est fournie par la barre système sur iOS 26 ; le Dock maison reste le rendu sur iOS < 26 et hors iOS.
- L'écart à la constitution II (« 3 couches ») déjà justifié en 003 s'étend à la barre d'onglets et aux feuilles système (DESIGN.md §2 prescrit le natif sur iOS 26+).
- Le Liquid Glass natif nécessite un development build (Expo Go non garanti) et iOS 26 ; l'Android garde un rendu fonctionnel sans exigence de fidélité.
- La cause du dépassement de délai est la demande de focus pendant l'animation d'entrée et en double (ouverture automatique + rappel différé) ; la correction vise ce comportement, pas les messages internes d'iOS hors de l'app.
- Les libellés des onglets (« Aujourd'hui », « Atelier ») et le contenu des écrans sont inchangés ; aucun texte ajouté.
- Le Splash et le verrou Face ID gardent leur apparence ; seule leur place dans l'enchaînement change.
