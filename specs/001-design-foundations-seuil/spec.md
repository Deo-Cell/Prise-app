# Feature Specification: Fondations du design system, Splash et Seuil

**Feature Branch**: `001-design-foundations-seuil`

**Created**: 2026-10-27

**Status**: Draft

**Input**: User description: "Mettre en place les fondations du design system (theme.ts, composant Glass en verre liquide) ainsi que l'Écran de démarrage (Splash) et le Seuil (Onboarding/Auth) selon DESIGN.md et design-reference/prise-prototype.html"

**Sources de vérité**: `DESIGN.md` (§0 principes, §1 tokens, §2 Liquid Glass, §3 typographie, §4 mouvement & haptique, §5.1 l'Onde, §6 écrans, §8 accessibilité) et `design-reference/prise-prototype.html` (écrans `splash` et `seuil`). En cas d'écart, le prototype fait foi pour le rendu, DESIGN.md pour les valeurs.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Une identité visuelle unique et cohérente (Priority: P1)

Toute personne qui ouvre l'application perçoit immédiatement la direction « Onde » : fond studio noir (ou blanc pur), verre liquide, un seul spectre violet → magenta, typographie Outfit. Les deux thèmes (Sombre « Obsidian Studio », Clair « Pure Atelier ») suivent le réglage système, et chaque surface de verre présente la même matière : flou d'arrière-plan, matière en dégradé, liseré de lumière en haut, bordure fine et ombre portée.

**Why this priority**: Tous les écrans suivants (Aujourd'hui, Prise, Retour, Atelier, Profil) reposent sur ces fondations. Sans elles, chaque écran inventerait ses couleurs et violerait le principe II de la constitution.

**Independent Test**: Afficher un écran de démonstration interne contenant une surface de verre fin, une surface de verre épais, un bouton primaire et un texte de chaque niveau d'échelle typographique, dans les deux thèmes ; comparer visuellement au prototype et vérifier que chaque valeur provient du catalogue de tokens.

**Acceptance Scenarios**:

1. **Given** le système est en mode sombre, **When** l'application s'ouvre, **Then** le fond est `#06050C`, le texte principal `#F3F2F8`, et les halos ambiants (bas) et blob (haut-droite) sont visibles derrière le contenu.
2. **Given** le système est en mode clair, **When** l'application s'ouvre, **Then** le fond est `#FAFAFC` (jamais crème) et toutes les couleurs basculent vers les valeurs « Pure Atelier ».
3. **Given** une surface de verre fin est posée sur un halo, **When** on l'observe, **Then** le halo est flouté à travers elle, sa matière suit un dégradé `from → mid (45 %) → to`, un liseré clair de 1 px marque son arête haute, et une bordure fine l'entoure.
4. **Given** une surface de verre épais (feuille, bulle), **When** on l'observe, **Then** son flou est plus fort que celui du verre fin et son remplissage est l'aplat `sheet`.
5. **Given** l'utilisateur change le thème système pendant l'utilisation, **When** il revient dans l'application, **Then** tous les écrans affichés reflètent le nouveau thème sans redémarrage.

---

### User Story 2 - Le Seuil : entrer et s'identifier sans lire de mode d'emploi (Priority: P1)

Une nouvelle personne arrive sur le Seuil. « Bienvenue sur Prise » apparaît lettre par lettre, puis la question « Quel est votre prénom ? » avec l'Onde au centre et la légende « Touchez, puis parlez ». Elle touche l'Onde, dit son prénom (« J'écoute… », l'Onde réagit à sa voix), puis lit « Bonjour, Alex. ». Elle choisit « Continuer avec Face ID » ou « Utiliser un e-mail » (feuille de verre → e-mail → code à 6 chiffres), et arrive sur l'écran Aujourd'hui.

**Why this priority**: C'est la porte d'entrée du produit ; sans elle, aucun utilisateur ne peut accéder au reste. Elle établit aussi la première relation voix ↔ Onde.

**Independent Test**: Lancer l'application sur un appareil sans session existante, parcourir le Seuil jusqu'à l'arrivée sur la destination post-authentification, par chacune des deux voies (Face ID, e-mail).

**Acceptance Scenarios**:

1. **Given** le Seuil s'affiche, **When** il apparaît, **Then** « Bienvenue sur Prise » s'écrit lettre par lettre (50 ms par lettre) sous le logo, avec un effleurement haptique à ≈ 1,3 s, puis cède la place à « Quel est votre prénom ? » à 2,7 s (ou immédiatement si l'utilisateur touche l'écran).
2. **Given** l'étape « Quel est votre prénom ? » avec la légende « Touchez, puis parlez », **When** l'utilisateur touche l'Onde, **Then** un impact haptique est émis, la légende devient « J'écoute… » et l'Onde passe de l'état respiration à l'état réactif à la voix.
3. **Given** l'Onde écoute, **When** l'utilisateur a prononcé son prénom, **Then** un haptique de succès est émis, le titre devient « Bonjour, {prénom}. » et deux actions apparaissent dans le tiers bas : « Continuer avec Face ID » (pilule primaire) et « Utiliser un e-mail » (lien secondaire).
4. **Given** l'étape « Bonjour », **When** l'utilisateur touche « Continuer avec Face ID » et la biométrie réussit, **Then** un panneau de verre épais centré (170 × 170, rayon 42) montre l'icône de scan puis une coche magenta, un haptique de succès est émis, et l'application ouvre la destination post-authentification.
5. **Given** l'étape « Bonjour », **When** l'utilisateur touche « Utiliser un e-mail », **Then** une feuille de verre épais (marges 8, rayon 44) monte depuis le bas sur un voile sombre, avec « Votre e-mail », un champ (`nom@exemple.fr`) et la pilule « Recevoir le code ».
6. **Given** la feuille e-mail, **When** l'utilisateur touche le voile, **Then** la feuille se ferme et l'étape « Bonjour » réapparaît.
7. **Given** un e-mail valide saisi, **When** l'utilisateur touche « Recevoir le code », **Then** la feuille affiche « Code envoyé » et 6 cases de code ; chaque chiffre saisi déclenche un effleurement et colore la bordure de sa case en magenta ; le 6e chiffre correct déclenche un haptique de succès et ouvre la destination post-authentification.

---

### User Story 3 - Le Splash : une signature animée de 2,7 s (Priority: P2)

À chaque lancement à froid, l'utilisateur voit l'anneau violet → magenta entrer en tournant, le point magenta se poser au centre puis se décaler avec un rebond, le mot « prise » passer du flou au net, puis l'ensemble grossir légèrement et s'effacer. Un toucher n'importe où passe l'animation.

**Why this priority**: Il installe la marque mais n'est pas bloquant fonctionnellement ; le Seuil reste accessible même sans lui.

**Independent Test**: Lancer l'application à froid, chronométrer la séquence et comparer image par image au prototype ; toucher l'écran à 0,5 s et vérifier le passage immédiat.

**Acceptance Scenarios**:

1. **Given** un lancement à froid, **When** le Splash démarre, **Then** la séquence suit cette chronologie : halo radial (entrée 1,6 s dès 0,2 s) · anneau (0–0,9 s) · point magenta 36 px avec lueur, rebond (0,55–1,35 s) · « prise » 30/500 flou → net (1,1–1,8 s) · sortie opacité 0 + échelle 1,06 (2,2–2,7 s).
2. **Given** le Splash, **When** il atteint ≈ 1,05 s, **Then** un effleurement haptique « ouverture » est émis.
3. **Given** le Splash en cours, **When** l'utilisateur touche l'écran, **Then** l'application passe immédiatement à l'écran suivant.
4. **Given** la fin du Splash, **When** aucune session n'existe, **Then** le Seuil s'affiche ; **When** une session valide existe, **Then** la destination post-authentification s'affiche directement.
5. **Given** « Réduire les animations » est activé, **When** le Splash joue, **Then** la rotation de l'anneau et le rebond du point sont supprimés, seuls les fondus sont conservés.

---

### Edge Cases

- **Micro refusé** : l'Onde reste en respiration ; aucun texte d'erreur long — la légende devient une variante courte (≤ 4 mots) et un toucher ouvre le réglage d'autorisation. [Choix de variante dans Assumptions]
- **Prénom non compris / silence** au bout de 6 s d'écoute : retour à l'étape « Quel est votre prénom ? » avec la légende initiale, sans message d'erreur.
- **Biométrie indisponible** (non enrôlée, matériel absent) : la pilule « Continuer avec Face ID » n'apparaît pas ; « Utiliser un e-mail » devient l'action primaire (pilule).
- **Biométrie échouée ou annulée** : le panneau se ferme, l'étape « Bonjour » réapparaît, impact haptique, aucun texte ajouté.
- **E-mail invalide** : la pilule « Recevoir le code » reste inactive (opacité réduite) tant que le format n'est pas valide.
- **Code erroné** : les 6 cases tremblent brièvement, leurs bordures passent magenta puis se vident ; impact haptique.
- **Code expiré / non reçu** : un lien secondaire « Renvoyer » apparaît après 30 s dans la feuille.
- **Hors ligne** lors de l'envoi du code : la pilule affiche un état indisponible ; aucun paragraphe explicatif.
- **Application mise en arrière-plan** pendant le Splash ou l'écoute : au retour, le Splash est passé et l'écoute est annulée (retour à l'étape question).
- **Prénom long** (> 14 caractères) : « Bonjour, {prénom}. » reste sur 2 lignes maximum avec équilibrage des lignes.

## Requirements *(mandatory)*

### Functional Requirements

**Fondations — tokens et thèmes**

- **FR-001**: Le système MUST exposer un catalogue unique de tokens de design reprenant à l'identique les valeurs de DESIGN.md §1.4 (couleurs Dark et Light, `space`, `radius`), plus les tokens de mouvement (`spring.geste`, `spring.souffle`, respiration) de §4 et l'échelle typographique de §3.
- **FR-002**: Le système MUST sélectionner automatiquement le thème Sombre ou Clair selon le réglage de l'appareil, et MUST accepter une préférence utilisateur qui le remplace (le réglage visible arrive avec la feuille Profil, hors périmètre).
- **FR-003**: Aucun écran ni composant de cette fonctionnalité ne MUST utiliser de couleur, rayon, espacement, durée ou courbe en dehors du catalogue de tokens.
- **FR-004**: Le système MUST charger la police Outfit (graisses 300, 400, 500) avant d'afficher le premier écran textuel ; les chiffres de code utilisent la chasse fixe.
- **FR-005**: Le système MUST fournir un fond d'écran commun affichant `glow.ambient` (bas) et `glow.blob` (haut-droite) derrière le contenu, dans les deux thèmes.

**Fondations — verre liquide**

- **FR-006**: Le système MUST fournir une surface « Glass » réutilisable à deux niveaux — **fin** (flou modéré + dégradé `glass.from → mid → to`) et **épais** (flou fort + aplat `sheet`) — composée de 3 couches : flou de l'arrière-plan, matière, bordure + liseré spéculaire.
- **FR-007**: La surface Glass MUST accepter un rayon (valeur du catalogue `radius`, 32 par défaut) et une teinte optionnelle (radial depuis le coin haut-gauche, 30 % sombre / 16 % clair, fondu à 60 %).
- **FR-008**: La surface Glass MUST afficher une bordure fine `border`, un liseré haut `specular.top` de 1 px inset de 0,6 × rayon de chaque côté, et l'ombre portée propre à chaque thème (§2).
- **FR-009**: Le système MUST fournir un voile de fond modal (`rgba(0,0,0,0.30–0.35)`) qui ferme la feuille au toucher.
- **FR-010**: Le système MUST fournir une pilule primaire (hauteur 60, rayon 30, `pillBg`/`pillInk`, 17/500) et un bouton secondaire texte (hauteur 48, `ink2`, 15).

**Fondations — mouvement, haptique, Onde**

- **FR-011**: Le système MUST fournir la grammaire haptique de §4 (Effleurement, Cran, Impact, Succès) sous forme d'actions nommées réutilisables.
- **FR-012**: Toutes les animations de cette fonctionnalité MUST rester fluides à la fréquence native de l'écran et MUST respecter « Réduire les animations » (§8).
- **FR-013**: Le système MUST fournir l'Onde (§5.1) avec les états `idle` (respiration seule) et `live` (réaction au niveau sonore du micro, lissage 0,14/frame, figée sous 0,05), à la taille 150 pour le Seuil. L'état `flash` (tic) est hors périmètre.

**Splash**

- **FR-014**: Le Splash MUST jouer la séquence décrite dans US3-AS1 avec une durée totale de 2,7 s, en utilisant le même anneau/point/mot que le logo.
- **FR-015**: Un toucher n'importe où sur le Splash MUST passer immédiatement à l'écran suivant.
- **FR-016**: À la fin du Splash, le système MUST router vers le Seuil sans session valide, sinon vers la destination post-authentification.

**Seuil**

- **FR-017**: Le Seuil MUST enchaîner les étapes `bienvenue → question → écoute → bonjour → (Face ID | e-mail → code) → destination`, chacune avec les textes exacts du prototype et une entrée d'écran `spring.souffle`.
- **FR-018**: Le Seuil MUST capturer le prénom de l'utilisateur à la voix après un toucher sur l'Onde, et l'afficher dans « Bonjour, {prénom}. ». Dans cette fonctionnalité, l'Onde réagit au niveau réel du micro, mais la reconnaissance du prénom est **simulée** (prénom de démonstration) derrière un point d'extension remplaçable par la future brique de transcription, sans modifier le Seuil.
- **FR-019**: Le Seuil MUST proposer l'authentification par biométrie locale (Face ID) et par e-mail avec code à usage unique de 6 chiffres. La biométrie est **réelle** (biométrie locale de l'appareil). La voie e-mail passe par un **service de comptes simulé** (envoi de code fictif, code de démonstration accepté) derrière un point d'extension remplaçable par le vrai service sans modifier le Seuil.
- **FR-025**: Le service simulé de comptes MUST reproduire les comportements observables du vrai service : envoi réussi, code erroné, code expiré, hors ligne — afin que les cas limites soient testables dès maintenant.
- **FR-020**: Le système MUST conserver le prénom et l'état de session entre deux lancements, afin que FR-016 puisse sauter le Seuil.
- **FR-021**: Chaque étape du Seuil MUST afficher au maximum 12 mots visibles (logo inclus) et placer son action principale dans les 40 % bas de l'écran.
- **FR-022**: Les textes du Seuil MUST respecter la typographie française (espace insécable avant `?` `!` `:`), en sentence case.
- **FR-023**: Le Dock flottant MUST être absent du Splash et du Seuil.
- **FR-024**: L'Onde MUST être annoncée par le lecteur d'écran comme une action (« Dire mon prénom ») et toutes les cibles tactiles MUST mesurer au moins 44 × 44 pt.

### Key Entities

- **Thème**: ensemble nommé (Sombre / Clair) de valeurs de couleur, de verre et de flou ; un seul actif à la fois.
- **Préférence de thème**: choix utilisateur (Système / Sombre / Clair), persistant ; Système par défaut.
- **Profil local**: prénom capturé au Seuil ; persistant sur l'appareil.
- **Session**: état authentifié de l'utilisateur (méthode : biométrie ou e-mail), persistant ; détermine le routage après le Splash.
- **Étape du Seuil**: `bienvenue`, `question`, `écoute`, `bonjour`, `biométrie`, `e-mail`, `code` ; une seule active.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des couleurs, rayons, espacements et durées utilisés par les écrans livrés proviennent du catalogue de tokens (audit : zéro valeur littérale hors catalogue).
- **SC-002**: Une nouvelle personne passe du lancement à la destination post-authentification en moins de 45 s par la voie Face ID, et moins de 90 s par la voie e-mail (hors délai de réception de l'e-mail).
- **SC-003**: Aucune étape du Splash ou du Seuil n'affiche plus de 12 mots visibles simultanément.
- **SC-004**: La séquence Splash dure 2,7 s ± 0,1 s, et un toucher la passe en moins de 150 ms.
- **SC-005**: Les animations du Splash, du Seuil et de l'Onde ne présentent aucune saccade perceptible (≥ 58 images/s soutenues sur l'appareil de référence).
- **SC-006**: Placés côte à côte avec le prototype aux mêmes dimensions, le Splash et chaque étape du Seuil sont jugés conformes par le porteur du design (positions, tailles, couleurs, chronologie) dans les deux thèmes.
- **SC-007**: Le contraste texte/fond atteint ≥ 4,5:1 pour tout texte du Splash et du Seuil, dans les deux thèmes.
- **SC-008**: Lors d'un second lancement avec session valide, l'utilisateur atteint la destination en moins de 3,5 s sans repasser par le Seuil.

## Assumptions

- **Plateforme cible** : iPhone (iOS) en priorité, portrait uniquement ; l'appareil de référence est un iPhone récent avec Face ID. Android n'est pas visé dans cette fonctionnalité mais ne doit pas être bloqué.
- **Destination post-authentification** : l'écran Aujourd'hui n'existe pas encore ; un écran temporaire minimal (fond + halos + logo) le remplace jusqu'à sa propre spécification.
- **Le prénom « Alex »** du prototype sert de prénom de démonstration tant que la reconnaissance est simulée (FR-018).
- **Dépendances différées** : la transcription vocale réelle et le service de comptes réel (OTP e-mail) feront l'objet de fonctionnalités ultérieures ; ils se brancheront sur les points d'extension de FR-018 et FR-019.
- **Session simulée** : une connexion par e-mail simulée crée une session locale persistante, au même titre qu'une connexion biométrique.
- **Micro refusé** : légende de remplacement « Autoriser le micro » (3 mots) ; toucher → réglages système.
- **Expiration d'écoute** : 6 s sans parole reconnue ramènent à l'étape question.
- **Renvoi du code** : disponible après 30 s ; code valable 10 minutes (pratique courante des codes à usage unique).
- **Préférence de thème** : stockée localement ; son interface de réglage (feuille Profil) est hors périmètre.
- **Hors périmètre** : Dock flottant, Sceau profil, feuille Profil, écrans Aujourd'hui / Prise / Retour / Atelier, Capsules PREP, Partition, état `flash` de l'Onde, Live Activity, déconnexion.
- **Rendu natif du verre** : sur les versions système qui exposent un matériau verre liquide natif, il peut être préféré à la recette 3 couches à condition d'un rendu équivalent (DESIGN.md §2).
- **Conversions de couleur** : les valeurs hex de DESIGN.md §1.4 font foi (les valeurs oklch ne sont qu'indicatives).
