# Feature Specification: Déblocage OTP du Seuil, Liquid Glass natif et thème iOS en temps réel

**Feature Branch**: `003-otp-glass-theme`

**Created**: 2026-10-29

**Status**: Draft

**Input**: User description: "Corriger le blocage OTP Seuil, intégrer expo-glass-effect pour le vrai Liquid Glass natif avec Dock glissant, et synchroniser le thème iOS en temps réel"

**Constat (état actuel, livré par 001/002)**:
- **OTP** : la voie e-mail du Seuil utilise un service de comptes simulé ; aucun e-mail n'est envoyé, seul le code de démonstration fonctionne. Un utilisateur réel reste bloqué sur « Code envoyé ». Les identifiants du service de comptes du projet sont désormais configurés localement.
- **Verre** : toutes les surfaces utilisent la recette en 3 couches (flou + matière + liseré), y compris sur les versions d'iOS qui offrent le matériau Liquid Glass natif.
- **Thème** : la rangée « Thème » de la feuille Profil bascule uniquement entre Sombre et Clair et mémorise ce choix ; dès le premier toucher, l'app cesse de suivre le réglage d'apparence d'iOS.

**Directives techniques imposées** : voir [directives.md](./directives.md) (à appliquer par `/speckit-plan`).

**Sources de vérité** : `DESIGN.md` §2 (« Sur iOS 26+, préférer les matériaux natifs Liquid Glass si exposés »), §5.4 (Dock), §5.5 (réglage Thème), §6 (Seuil) ; constitution I–V.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Recevoir un vrai code et entrer dans l'app (Priority: P1)

Au Seuil, l'utilisateur choisit « Utiliser un e-mail », saisit son adresse, touche « Recevoir le code » et reçoit réellement un e-mail contenant un code à 6 chiffres. Il saisit (ou colle / remplit automatiquement) ce code dans les 6 cases et arrive sur Aujourd'hui. Sa session est conservée au relancement.

**Why this priority**: c'est un blocage : sans code réel, aucun nouvel utilisateur ne peut entrer par e-mail (et Face ID n'est pas disponible partout).

**Independent Test**: avec une adresse réelle, parcourir le Seuil jusqu'à Aujourd'hui en moins de 2 minutes ; relancer l'app : Aujourd'hui directement.

**Acceptance Scenarios**:

1. **Given** la feuille e-mail avec une adresse valide, **When** l'utilisateur touche « Recevoir le code », **Then** un e-mail contenant un code à 6 chiffres est envoyé à cette adresse et la feuille passe à « Code envoyé » avec les 6 cases prêtes à la saisie (clavier numérique ouvert).
2. **Given** « Code envoyé », **When** l'utilisateur saisit le bon code, **Then** un haptique de succès est émis, une session est ouverte et Aujourd'hui s'affiche.
3. **Given** « Code envoyé », **When** iOS propose le code reçu par e-mail au-dessus du clavier ou que l'utilisateur colle 6 chiffres, **Then** les 6 cases se remplissent d'un coup et la vérification démarre.
4. **Given** un code erroné, **When** le 6e chiffre est saisi, **Then** les cases tremblent et se vident (impact haptique), la saisie reste active et l'utilisateur peut réessayer sans rouvrir la feuille.
5. **Given** un code expiré, **When** il est saisi, **Then** les cases se vident et « Renvoyer » apparaît immédiatement.
6. **Given** « Code envoyé », **When** le délai minimal de renvoi du service est écoulé, **Then** « Renvoyer » apparaît ; un toucher renvoie un nouveau code.
7. **Given** une session ouverte par e-mail, **When** l'app est relancée, **Then** elle va directement sur Aujourd'hui ; **When** l'utilisateur se déconnecte, **Then** la session est aussi fermée côté service.

---

### User Story 2 - Thème qui suit iOS en direct (Priority: P1)

Par défaut, l'app suit l'apparence d'iOS : si l'utilisateur passe iOS en sombre ou en clair (Réglages, Centre de contrôle, bascule automatique au coucher du soleil), l'app change immédiatement, sans relancement, y compris le verre, les halos, l'Onde et la barre d'état. Dans la feuille Profil, la rangée « Thème » propose trois valeurs : Système, Sombre, Clair.

**Why this priority**: le comportement actuel casse la promesse « deux thèmes » dès le premier toucher et donne l'impression d'un bug.

**Independent Test**: app ouverte sur Aujourd'hui, basculer l'apparence d'iOS depuis le Centre de contrôle : l'app change en moins d'une seconde ; passer en Sombre forcé dans Profil : iOS en clair ne change plus l'app ; revenir à Système : l'app suit de nouveau.

**Acceptance Scenarios**:

1. **Given** Thème = Système et l'app au premier plan, **When** l'apparence d'iOS change, **Then** tous les écrans, feuilles et le Dock adoptent le nouveau thème en moins d'une seconde.
2. **Given** Thème = Système et l'app en arrière-plan, **When** l'apparence d'iOS change puis l'utilisateur revient, **Then** l'app affiche le bon thème dès le retour, sans clignotement de l'ancien.
3. **Given** la rangée Thème affichant « Système », **When** l'utilisateur la touche, **Then** elle passe à « Sombre », puis « Clair », puis « Système » (cran haptique à chaque toucher), et le choix persiste.
4. **Given** Thème = Sombre ou Clair, **When** l'apparence d'iOS change, **Then** l'app ne change pas.
5. **Given** un utilisateur qui avait choisi Sombre ou Clair avant cette version, **When** il met l'app à jour, **Then** son choix est conservé et la rangée l'affiche.

---

### User Story 3 - Vrai Liquid Glass et Dock glissant (Priority: P2)

Sur les iPhone qui disposent du matériau Liquid Glass natif, les surfaces de verre (Dock, feuilles, molettes, Sceau, dalles, panneau Face ID) utilisent ce matériau : réfraction et reflets réels qui réagissent au contenu derrière. Le Dock est une capsule de Liquid Glass ; son indicateur d'onglet est une lentille de verre qui glisse d'un onglet à l'autre : il glisse au toucher d'un onglet, et peut aussi être saisi et glissé au doigt ; pendant le glissé, la lentille s'étire dans le sens du mouvement et se soulève légèrement, puis se pose sur l'onglet le plus proche au relâchement (comportement de la barre d'onglets d'iOS 26). Sur les appareils sans Liquid Glass natif, la recette actuelle reste utilisée, à l'identique.

**Why this priority**: gain de fidélité visuelle majeur (DESIGN.md §2), mais l'app fonctionne déjà sans.

**Independent Test**: sur un iPhone compatible, comparer le Dock et une feuille avant/après : réfraction visible du halo et du contenu ; sur un appareil non compatible, rendu identique à 002.

**Acceptance Scenarios**:

1. **Given** un appareil compatible Liquid Glass natif, **When** Aujourd'hui s'affiche, **Then** le Dock, les molettes, le Sceau et le bouton ↻ sont rendus en Liquid Glass natif, teintés selon le thème courant.
2. **Given** un appareil non compatible, **When** les mêmes écrans s'affichent, **Then** le rendu est celui de la recette en 3 couches de 002, sans régression.
3. **Given** le Dock en Liquid Glass, **When** l'utilisateur touche un autre onglet, **Then** l'indicateur glisse jusqu'à lui avec le ressort « geste » (léger dépassement) et un effleurement haptique.
7. **Given** le Dock, **When** l'utilisateur pose le doigt sur l'indicateur et le fait glisser, **Then** la lentille suit le doigt dans les limites du Dock, s'étire dans le sens du mouvement (proportionnellement à la vitesse) et se soulève légèrement ; le libellé de l'onglet survolé passe en `ink`.
8. **Given** un glissé en cours, **When** l'utilisateur relâche, **Then** la lentille reprend sa forme et se pose sur l'onglet le plus proche avec le ressort « geste » ; si l'onglet change, effleurement haptique et changement d'écran ; sinon, aucun changement.
9. **Given** « Réduire les animations », **When** l'utilisateur glisse l'indicateur, **Then** la lentille suit le doigt sans étirement ni soulèvement et se pose sans dépassement.
4. **Given** une feuille (Profil, e-mail) ouverte, **When** elle monte, **Then** elle est en Liquid Glass épais natif sur appareil compatible et le contenu derrière reste perceptible.
5. **Given** le thème change, **When** une surface Liquid Glass est visible, **Then** sa teinte suit le nouveau thème immédiatement.
6. **Given** « Réduire la transparence » activé dans iOS, **When** une surface de verre s'affiche, **Then** elle devient opaque (aplat `sheet`) avec un contraste texte ≥ 4,5:1.

---

### Edge Cases

- **Service de comptes injoignable / hors ligne** : « Recevoir le code » reste inactif avec un état indisponible ; aucun paragraphe d'erreur ; nouvel essai possible dès le retour du réseau.
- **Limite d'envoi atteinte** (trop de demandes) : la pilule reste inactive jusqu'à la fin du délai ; « Renvoyer » n'apparaît qu'à l'issue du délai imposé par le service.
- **Identifiants du service absents** (build sans configuration) : l'app revient automatiquement au service simulé (code de démonstration), afin que les tests et démos restent possibles ; ce mode n'est jamais actif quand les identifiants sont présents.
- **E-mail reçu sous forme de lien** au lieu d'un code : hors périmètre côté app ; la configuration du modèle d'e-mail du service doit inclure le code (voir Assumptions).
- **Session expirée côté service** au relancement : renouvelée silencieusement si possible ; sinon, retour au Seuil.
- **Prénom** : le prénom capturé au Seuil reste stocké sur l'appareil ; l'envoyer au service est hors périmètre.
- **Thème changé pendant qu'une feuille est ouverte** : la feuille change de thème sans se fermer.
- **Réduire les animations** : l'indicateur du Dock glisse sans dépassement.
- **Liquid Glass natif disponible mais désactivé par le système** (mode basse consommation, accessibilité) : bascule vers la recette 3 couches ou l'aplat opaque, sans plantage.

## Requirements *(mandatory)*

### Functional Requirements

**Déblocage OTP (US1)**

- **FR-001**: « Recevoir le code » MUST déclencher l'envoi réel d'un e-mail contenant un code à usage unique de 6 chiffres via le service de comptes du projet.
- **FR-002**: La saisie du code MUST valider le code auprès du service ; en cas de succès, une session réelle MUST être ouverte, conservée sur l'appareil de façon sécurisée et rechargée au relancement.
- **FR-003**: Les 6 cases MUST recevoir le focus clavier dès l'apparition de « Code envoyé », MUST accepter le remplissage automatique iOS et le collage de 6 chiffres, et un toucher sur les cases MUST rouvrir le clavier s'il a été fermé.
- **FR-004**: Code erroné ⇒ cases vidées + tremblement + impact haptique, saisie toujours active ; code expiré ⇒ cases vidées + « Renvoyer » visible ; hors ligne ou limite atteinte ⇒ pilule inactive, aucun texte ajouté.
- **FR-005**: « Renvoyer » MUST apparaître seulement après le délai minimal de renvoi imposé par le service (au moins 60 s), ou immédiatement après un code expiré.
- **FR-006**: « Se déconnecter » MUST fermer la session côté service et sur l'appareil.
- **FR-007**: Le service simulé MUST rester disponible pour les tests automatisés et pour un build sans identifiants ; il MUST être désactivé dès que les identifiants du service sont présents.
- **FR-008**: Les identifiants du service MUST être lus depuis la configuration locale non versionnée ; aucune clé ne doit apparaître dans le code source ni dans l'historique.
- **FR-009**: Le Seuil MUST rester à ≤ 12 mots visibles par étape (aucun nouveau texte d'erreur).

**Thème en temps réel (US2)**

- **FR-010**: La préférence de thème MUST offrir trois valeurs : Système (défaut), Sombre, Clair.
- **FR-011**: En mode Système, l'app MUST appliquer tout changement d'apparence d'iOS en moins d'une seconde, au premier plan comme au retour de l'arrière-plan, sur l'ensemble des écrans, feuilles, Dock, halos, Onde et barre d'état.
- **FR-012**: La rangée Thème de la feuille Profil MUST afficher la valeur courante (« Système », « Sombre » ou « Clair ») et passer à la suivante au toucher (Système → Sombre → Clair → Système) avec un cran haptique.
- **FR-013**: Une préférence Sombre ou Clair enregistrée avant cette version MUST être conservée.

**Liquid Glass natif (US3)**

- **FR-014**: Sur les appareils qui exposent le matériau Liquid Glass natif, toutes les surfaces de verre MUST l'utiliser, avec deux niveaux équivalents à « fin » et « épais » et une teinte issue du thème courant.
- **FR-015**: Sur les appareils non compatibles, ou quand le système désactive l'effet, la recette en 3 couches actuelle MUST être utilisée sans changement visuel par rapport à 002.
- **FR-016**: La bordure fine (`border`) et le rayon de chaque surface MUST être conservés dans les deux rendus ; le liseré spéculaire peint MUST être retiré quand le matériau natif fournit déjà le reflet d'arête.
- **FR-017**: Le Dock MUST être une capsule de Liquid Glass (natif si disponible) dont l'indicateur d'onglet est une lentille de verre qui glisse vers l'onglet actif avec le ressort « geste » ; les dimensions de DESIGN.md §5.4 sont inchangées.
- **FR-017b**: L'indicateur MUST pouvoir être glissé au doigt : il suit le doigt (borné au Dock), s'étire horizontalement selon la vitesse (au plus +25 % de largeur, −10 % de hauteur) et se soulève (échelle ≤ 1,06) pendant le glissé ; au relâchement il se pose sur l'onglet le plus proche (ressort « geste ») et change d'onglet seulement si celui-ci diffère, avec un effleurement haptique. Le glissé MUST rester sur le thread d'interface (aucune saccade) et respecter « Réduire les animations » (pas d'étirement ni de soulèvement).
- **FR-018**: Avec « Réduire la transparence », toute surface de verre MUST devenir un aplat opaque `sheet` ; le contraste texte MUST rester ≥ 4,5:1.
- **FR-019**: Les animations du verre (Dock, feuilles) MUST rester fluides à la fréquence native et respecter « Réduire les animations ».

### Key Entities

- **Session** (existante) : désormais émise par le service de comptes réel (méthode e-mail) ; contient de quoi être renouvelée et révoquée.
- **Préférence de thème** (existante) : Système | Sombre | Clair ; Système par défaut.
- **Capacité de verre** : natif disponible ou non sur l'appareil (et actif ou non selon l'accessibilité) ; détermine le rendu de toutes les surfaces.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des nouveaux utilisateurs testés entrent par e-mail avec une adresse réelle, en moins de 2 minutes du toucher « Utiliser un e-mail » jusqu'à Aujourd'hui (hors délai de réception de l'e-mail).
- **SC-002**: L'e-mail contenant le code arrive en moins de 30 secondes dans 95 % des essais.
- **SC-003**: En mode Système, l'app reflète un changement d'apparence d'iOS en moins d'une seconde dans 100 % des essais, au premier plan et au retour de l'arrière-plan.
- **SC-004**: Aucune clé du service de comptes n'est présente dans le dépôt (vérification automatisée).
- **SC-005**: Sur iPhone compatible, le porteur du design juge le Dock et les feuilles « vrai Liquid Glass » (réfraction visible) ; sur appareil non compatible, aucune différence visuelle avec 002.
- **SC-006**: Le changement d'onglet reste fluide (aucune saccade perceptible) avec le Liquid Glass natif.
- **SC-007**: Aucun écran ne dépasse 12 mots visibles (feuille Profil exemptée, cf. 002 FR-022).

## Assumptions

- **Service de comptes** : le projet Supabase déjà configuré localement (`.env`, non versionné) ; l'authentification par code e-mail est activée et le modèle d'e-mail « Magic Link / OTP » contient le code (`{{ .Token }}`) — action à faire dans la console du service, documentée dans le quickstart.
- **Longueur du code** : 6 chiffres (réglage par défaut du service), conforme à DESIGN.md §6.
- **Délai de renvoi** : celui du service (60 s par défaut) remplace les 30 s de 001.
- **Création de compte** : un e-mail inconnu crée automatiquement un compte au premier code validé.
- **Voie Face ID** : inchangée (session locale) ; la lier à un compte du service est hors périmètre.
- **Liquid Glass natif** : disponible à partir d'iOS 26 ; sur iOS antérieur et Android, rendu 3 couches. La vérification visuelle exige un appareil ou simulateur iOS 26.
- **Constitution II** (« 3 couches superposées ») : DESIGN.md §2 autorise explicitement le matériau natif sur iOS 26+ ; l'écart est justifié dans le plan et la recette 3 couches reste la référence hors iOS 26.
- **Hors périmètre** : synchronisation du profil, des statistiques ou des réglages avec le service (reste local, cf. 002) ; écrans Prise, Retour, Atelier.
