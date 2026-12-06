# Feature Specification: Expo Router, build installable et documentation

**Feature Branch**: `014-expo-router-build-docs`

**Created**: 2026-12-06

**Status**: Draft

**Input**: User description: "Finaliser les critères obligatoires : (1) navigation par fichiers (Expo Router, `src/app/`) avec garde Seuil / onglets, présentations plein écran et feuilles identiques, barre d'onglets Liquid Glass et Dock conservés, écrans existants réutilisés ; (2) profils de build `development`, `preview` (installable hors store, autre téléphone) et `production` ; (3) `README.md` complet et `DOC_IA.md` (usage de l'IA) ; (4) tsc 0 erreur, tests verts, projet natif régénéré."

**Sources de vérité** : DESIGN.md, constitution I–V ; 004 (navigation native), 006 (onglets Liquid Glass), 013 (états, sécurité).

## Clarifications

### Session 2026-12-06

- Q: Données passées entre écrans (résultat d'analyse, transcription, coach) ? → A: une route est une adresse ; les objets volumineux restent en mémoire et l'adresse ne porte qu'une clé courte. Ouverture à froid d'une adresse sans donnée ⇒ retour à Aujourd'hui.
- Q: Barre d'onglets native : celle de React Navigation ou celle du routeur ? → A: celle du routeur (même composant système, mêmes icônes modèles contour / plein, même teinte magenta) ; Dock 003 conservé sous iOS 26.
- Q: « Analyse impossible » : écran de la Prise ou route dédiée ? → A: route dédiée `prise-error`, qui remplace la Prise ; « Réessayer » ne rejoue que les étapes manquantes.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Même application, navigation par adresses (Priority: P1)

L'utilisateur ne voit aucune différence : splash, Seuil, Aujourd'hui, Atelier, Prise plein écran, Retour, feuilles PREP / Transcription / Coach / Profil, Dock ou barre système. Chaque écran a désormais une adresse (`prise://…`).

**Why this priority**: critère obligatoire (navigation par fichiers) ; aucune régression tolérée.

**Independent Test**: suite de tests du routeur et E2E rejouées sur la nouvelle navigation ; parcours manuel sur simulateur.

**Acceptance Scenarios**:

1. **Given** aucune session, **Then** splash puis Seuil ; aucun écran d'onglets n'est atteignable.
2. **Given** une session, **Then** splash (et verrou Face ID si activé) puis Aujourd'hui ; le Seuil n'est plus atteignable.
3. **Given** Aujourd'hui, **When** l'Onde est touchée, **Then** la Prise s'ouvre en plein écran sans geste de fermeture ; Terminer ⇒ Retour la remplace.
4. **Given** le Retour, **Then** PREP, Transcription et Coach s'ouvrent en feuilles ; Profil en feuille pleine hauteur depuis le Sceau.
5. **Given** iOS 26, **Then** barre d'onglets système Liquid Glass (icônes contour / plein, teinte magenta) ; sinon Dock flottant, masqué pendant la Prise.
6. **Given** une erreur d'analyse, **Then** « Analyse impossible » remplace la Prise ; « Réessayer » ⇒ Retour ; « Fermer » ⇒ onglets.
7. **Given** une adresse ouverte sans ses données (ex. Retour à froid), **Then** retour à Aujourd'hui sans plantage.

---

### User Story 2 - Build installable sur un autre téléphone (Priority: P1)

Un testeur reçoit un lien d'installation (iOS ad hoc, APK Android) produit par le service de build et installe l'app sans store.

**Why this priority**: critères « Build compilé et installable » et « testé sur un autre téléphone ».

**Independent Test**: `eas build --profile preview --platform android` ⇒ APK installable ; iOS ⇒ appareil enregistré, lien d'installation.

**Acceptance Scenarios**:

1. **Given** le profil `preview`, **Then** distribution interne (iOS ad hoc, APK Android), variables publiques du proxy, aucune clé Groq.
2. **Given** le profil `development`, **Then** client de développement installable sur simulateur et appareil.
3. **Given** le profil `production`, **Then** build store avec numéro de build incrémenté automatiquement.

---

### User Story 3 - Comprendre et reprendre le projet (Priority: P1)

Un évaluateur ou un nouveau développeur installe, configure, teste et comprend les choix techniques et la manière dont l'IA a été utilisée.

**Why this priority**: documentation obligatoire (README, DOC_IA).

**Independent Test**: suivre le README depuis un clone vierge jusqu'au lancement et aux tests ; DOC_IA couvre cadrage, workflow, outils, exemples de prompts, itérations.

**Acceptance Scenarios**:

1. **Given** le README, **Then** présentation, prérequis, installation pas à pas, variables d'environnement, architecture, choix justifiés, tests (unitaires, composants, E2E Jest et Maestro), builds, preuve RLS.
2. **Given** DOC_IA.md, **Then** rôle des fichiers de cadrage, du workflow Spec Kit, des outils, prompts réels et itérations (simulateur / appareil, typographie iOS, proxy Groq, sévérité du score, constitution).

### Edge Cases

- Lien profond vers un écran protégé sans session ⇒ Seuil.
- Retour système Android sur la Prise ⇒ sans effet (fermeture par « Terminer » uniquement).
- Données en mémoire perdues (rechargement) sur Retour / feuilles ⇒ Aujourd'hui.
- Polices non chargées ⇒ rien n'est affiché avant elles (splash natif maintenu).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La navigation MUST être définie par fichiers sous `src/app/` : racine, `splash`, `gate`, `seuil` (+ feuille), `(tabs)` (Aujourd'hui, Atelier), `prise`, `retour`, `prise-error`, `prep`, `transcript`, `coach`, `profile`.
- **FR-002**: La racine MUST fournir polices, splash natif, gestes, zones sûres, thème, services, actions de session, et garder les groupes Seuil / onglets selon la session (aucun écran interdit atteignable).
- **FR-003**: Présentations identiques à 013 : Prise, Retour et Analyse impossible en plein écran sans geste ; PREP « fitToContents » ; Transcription et Coach 60 % / 100 % ; Profil 100 % ; poignée et rayon de feuille du thème.
- **FR-004**: Onglets : barre système Liquid Glass si disponible (icônes modèles contour / plein, libellés Outfit, teinte magenta, retour haptique au changement), Dock 003 sinon.
- **FR-005**: Les composants de `src/screens/` MUST être réutilisés tels quels (seuls les imports de navigation changent).
- **FR-006**: Les données lourdes entre écrans MUST transiter en mémoire, l'adresse ne portant qu'une clé ; clé inconnue ⇒ Aujourd'hui.
- **FR-007**: `app.json` MUST déclarer `scheme: "prise"` et le plugin du routeur ; le point d'entrée MUST être celui du routeur.
- **FR-008**: `eas.json` MUST définir `development` (client de dev, interne), `preview` (interne, iOS ad hoc, APK) et `production` (auto-incrément).
- **FR-009**: `README.md` et `DOC_IA.md` MUST couvrir les contenus listés en US3.
- **FR-010**: `npx tsc --noEmit` 0 erreur ; `npm test` vert ; `npx expo prebuild --platform ios --clean` réussi.

### Key Entities

- **Route** : adresse d'un écran, présentation, garde.
- **Passage de données** : clé courte ⇒ objet en mémoire (paramètres de prise, résultat, mots, coach).
- **Profil de build** : nom, distribution, plateforme, variables.

## Success Criteria *(mandatory)*

- **SC-001**: 100 % des scénarios de navigation existants (routeur, E2E) passent sur la nouvelle navigation.
- **SC-002**: 0 différence visible : mêmes écrans, présentations, onglets, ≤ 12 mots.
- **SC-003**: Un testeur installe le build `preview` sur un téléphone tiers en ≤ 5 min après réception du lien.
- **SC-004**: Un développeur lance l'app et les tests depuis un clone vierge en suivant le seul README.
- **SC-005**: tsc 0 erreur ; tests verts ; projet iOS régénéré sans erreur.

## Assumptions

- Le compte Expo / EAS et l'enregistrement des appareils iOS (`eas device:create`) sont faits par l'utilisateur ; aucun build distant n'est lancé ici.
- `expo-updates` (facultatif) n'est pas ajouté : pas de mises à jour OTA requises par la checklist.
- Le dossier `ios/` reste ignoré par git (généré par prebuild).
- `Projet-final-checklist.pdf` n'est pas dans le dépôt : critères repris de la demande.
