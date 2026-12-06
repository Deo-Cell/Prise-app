# DOC_IA — construire Prise avec des agents IA

L'app a été écrite avec **Claude Code** (CLI et extension VS Code) dans une boucle fixe : **cadrer → spécifier → planifier → découper → implémenter → vérifier sur simulateur ou appareil → corriger**. Ce document décrit les fichiers qui cadrent l'agent, le workflow, les outils, des prompts réels et les itérations qui ont changé le produit.

## 1. Fichiers de cadrage

L'agent ne repart jamais de zéro : ces fichiers sont relus à chaque session.

| Fichier | Rôle | Effet concret |
|---|---|---|
| [CLAUDE.md](CLAUDE.md) | Règles du projet, chargées automatiquement | Impose ≤ 12 mots par écran, styles issus de `DESIGN.md` uniquement, `npx tsc --noEmit` à 0 avant de déclarer une tâche finie, une branche par feature, Conventional Commits. |
| [AGENTS.md](AGENTS.md) | Consignes Expo pour tout agent | Interdit de se fier à la mémoire sur Expo (versions cassantes) : lire la doc de la version, utiliser `npx expo install`, Expo Router pour la navigation, ne jamais éditer `ios/` à la main. |
| `.specify/memory/constitution.md` | Constitution : 5 principes non négociables | I. ≤ 12 mots par écran. II. Design system. III. Quality gates et tests. IV. Zone du pouce. V. Animations natives 60/120 fps. Elle tranche les conflits (voir §5). |
| [DESIGN.md](DESIGN.md) | Design system | Couleurs, rayons, typographie, mouvement. Les jetons vivent dans `src/theme` et un test (`styleLiterals`) refuse les couleurs littérales ailleurs. |
| [design-reference/prise-prototype.html](design-reference/prise-prototype.html) | Référence visuelle | Prototype HTML : l'agent le compare à ce qu'il construit, écran par écran. |

Les dossiers `.specify/` (dont la constitution) et `.claude/` (skills Spec Kit) sont ignorés par git depuis la 013 : ils restent sur le poste de développement. `CLAUDE.md`, versionné, en reprend les règles clés.

## 2. Workflow Spec Kit

Chaque fonctionnalité a un dossier `specs/NNN-nom/` et une branche du même nom. Les commandes sont des skills Claude Code (`.claude/skills/speckit-*`).

| Étape | Skill | Produit |
|---|---|---|
| Spécifier | `/speckit-specify` | `spec.md` (scénarios, exigences FR-xxx, critères SC-xxx) et `checklists/requirements.md` |
| Clarifier | `/speckit-clarify` | Questions ciblées dont les réponses sont écrites dans `spec.md` |
| Planifier | `/speckit-plan` | `plan.md`, `research.md` (décisions et alternatives), `data-model.md`, `contracts/`, `quickstart.md` |
| Découper | `/speckit-tasks` | `tasks.md` : tâches numérotées T001…, avec chemins de fichiers |
| Implémenter | `/speckit-implement` | Code et tests, tâches cochées au fil de l'eau |
| Contrôler | `/speckit-analyze`, `/speckit-checklist` | Cohérence spec ↔ plan ↔ tâches |

Quatorze dossiers de spec (001 à 014) conservent l'historique des décisions : chacun explique pourquoi, pas seulement quoi.

Règle de fin de tâche : l'agent ne conclut qu'après `npx tsc --noEmit` (0 erreur) et `npm test` au vert. Avant un push, il vérifie aussi qu'aucun secret n'est indexé.

## 3. Outils et MCP

| Outil | Usage dans le projet |
|---|---|
| Claude Code (Bash, Read, Edit, Write) | Édition du code, lancement de `tsc`, `jest`, `expo-doctor`, `expo prebuild`, `git` |
| Plugin `expo` (dans `.claude/settings.json`) | Skills et conventions Expo pour les builds, EAS et les API de la version courante |
| Skills Spec Kit | Voir §2 |
| Skills `superpowers` | Débogage méthodique, TDD, vérification avant de conclure, revue de code |
| `gh` (GitHub CLI) | Pull requests et dépôt `origin` |
| Docs Expo (`docs.expo.dev`, `llms.txt`) | Lues avant d'écrire du code qui touche Expo, EAS ou React Native (consigne d'`AGENTS.md`) |
| Simulateur iOS et iPhone | Seule source de vérité pour le rendu, le clavier, le micro et Face ID |

Un serveur MCP de génération d'interface (`magic`) est configuré sur la machine de développement, mais il n'a pas servi : sa clé était invalide. Aucun écran n'en vient. Les écrans sont écrits à la main d'après `DESIGN.md`.

L'agent n'a pas de simulateur dans sa boucle : l'utilisateur lance l'app (`npx expo start --ios`) et renvoie ce qu'il voit.

## 4. Prompts réels

Extraits des demandes qui ont ouvert les fonctionnalités (citations conservées dans les `spec.md`).

**004 : navigation native et correction d'un bug de saisie**
> « Intégrer React Navigation avec Liquid Glass 100 % natif et corriger le timeout RemoteTextInput »

Le constat est écrit dans la spec : les feuilles et le Dock étaient des imitations, et le champ réclamait le focus pendant que la feuille bougeait encore.

**005 : retours des premiers tests réels**
> « Suite aux premiers tests réels : (1) signal sonore discret, haptique et chrono magenta aux 10 dernières secondes de la Prise […] (2) analyse < 3 s via Groq Whisper […] prompt qui garde les tics […] (3) coach LLM Groq (`json_object`) […] (4) notation stricte […] où 85+ se mérite ; (5) 25–30 questions existentielles […] `.env.example` avec `EXPO_PUBLIC_GROQ_API_KEY=`, aucune clé dans le code. »

**013 : exigences obligatoires du rendu**
Suppression de compte, cinq états par écran, proxy Groq côté serveur, preuve RLS, test E2E. Consigne de sécurité répétée à chaque étape : « sans commettre ni exposer de vraie clé dans le code, afin que `__tests__/noSecrets.test.ts` reste au vert ».

**014 : cette étape**
Migration vers Expo Router, `eas.json`, README et ce document, avec « enchaîne plan, tasks et implement sans validation intermédiaire », puis `tsc`, `npm test` et `expo prebuild` comme preuve.

Un bon prompt ici nomme **le symptôme observé**, **le critère de réussite vérifiable** et **la contrainte** (constitution, secret, nombre de mots).

## 5. Travail itératif, avec exemples

Ce que l'agent a proposé n'a pas toujours tenu face au simulateur ou à l'appareil.

### Revues sur simulateur et appareil

- **004 : clavier.** Sur simulateur, iOS journalisait des dépassements `RemoteTextInput`. La correction : ne demander le focus qu'une fois la feuille immobile (`useSettledFocus`), et une seule fois. Les feuilles e-mail et code sont des feuilles système.
- **012 : audio.** Sur iPhone, l'envoi du fichier à Whisper échouait : le `fetch` d'Expo refuse les parties `{ uri, name, type }` d'un `FormData`. Correctif (`d4a4767`) : envoi par `XMLHttpRequest`. Un test unitaire ne pouvait pas le révéler, seul l'appareil l'a fait.
- **011 : Expo Go.** Une erreur rouge apparaissait quand le module de reconnaissance vocale manquait. Correctif (`d374a5d`) : repli silencieux.

### Typographie iOS

La police Outfit a une boîte de ligne plus haute que la hauteur des majuscules : sur iPhone, les lettres des capsules, du « ? » et des pastilles n'étaient pas centrées. Spec 009 : un helper `glyphLine(size) = ceil(size × fontHeight)` fixe `lineHeight`, avec `includeFontPadding: false` et `textAlign: 'center'`. Une boîte de 1,26 em centre la majuscule à 0,02 em près. Le défaut ne se voyait pas dans les tests, seulement à l'œil sur l'appareil.

### Passage au proxy Groq côté serveur

- **012 :** clé `EXPO_PUBLIC_GROQ_API_KEY` lue depuis `.env`, jamais versionnée. La spec le dit : une clé `EXPO_PUBLIC_` reste extractible du binaire, donc **recette personnelle seulement**.
- **013 :** l'Edge Function `groq-coach` détient `GROQ_API_KEY`. L'app envoie le jeton de session de l'utilisateur. Le proxy refuse sans jeton (401), borne les tailles (413), n'accepte que deux modèles (400). Le client n'a changé que par ses en-têtes : les écrans n'ont pas bougé.
- **Modèle :** `llama-3.3-70b-versatile` a été retiré par Groq (erreur 404 `model_not_found`). Le coach est passé à `openai/gpt-oss-120b` (`2330ca3`), avec un diagnostic des replis d'analyse pour ne plus échouer en silence.

### Sévérité du score

La notation devait être stricte (spec 005 : « 85+ se mérite »). Le barème (012, FR-013) : contenu 40, structure 25, fluidité 20, complétude 15, avec des plafonds. Exemples testés dans `scoring.test.ts` : 15 s sur un sujet de 2 min ⇒ score ≤ 35 ; hors-sujet ⇒ ≤ 45 ; prise parfaite ⇒ ≥ 85 ; prise parfaite avec tics ⇒ < 85. Atteindre 85 demande un vrai discours.

### Arbitrages de constitution

Quand une demande heurte un principe, la constitution gagne et la décision est écrite dans la spec.

- **012 :** le « déclic » du coach était demandé « ≤ 10 mots », mais l'écran Retour compte déjà 5 mots fixes. Décision : **≤ 7 mots**, et un déclic plus long est remplacé par le déclic local.
- **004 :** sans Liquid Glass (iOS < 26), on garde le Dock dessiné ; les onglets n'ont qu'un libellé, sans symbole.

### Migration Expo Router (014)

- Expo Router embarque sa propre copie de React Navigation. Les paquets `@react-navigation/*` ne partagent pas son contexte : ils ont été **désinstallés** plutôt que mélangés.
- Les paramètres d'URL ne transportent que des chaînes : un registre en mémoire (`handoff`) porte les objets lourds.
- Les tests de navigation ont été portés sur `renderRouter`, les composants d'écran n'ont pas changé.
- Un incident de procédure : après un merge, les dossiers `.claude/` et `.specify/` (ignorés puis retirés de l'index sur une branche) ont disparu du disque. Ils ont été restaurés depuis le commit précédent. Leçon : sur une branche qui retire un fichier de l'index, le merge vers une branche qui le suivait le supprime aussi du disque.

## 6. Limites et vigilance

- Les sorties de l'agent ont été **relues et testées**, jamais acceptées telles quelles. Les tests automatisés ne remplacent pas la vérification à l'œil sur iPhone (typographie, clavier, haptique, Liquid Glass).
- Les clés ne passent jamais dans un prompt, un commit ou une spec. `noSecrets.test.ts` scanne les fichiers versionnés à chaque `npm test`.
- Les choix de produit (barème, ton du coach, sujets existentiels) restent ceux de l'auteur. L'agent exécute et propose, la spec garde la trace du choix.
