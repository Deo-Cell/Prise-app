# Instructions Claude Code — Éloquence Atelier

## Règles Fondamentales
1. **Zéro Surcharge Textuelle** : Respecte scrupuleusement la règle des ≤ 12 mots visibles par écran. Aucun paragraphe d'explication.
2. **Conformité au Design System** : Tous les styles, couleurs, dimensions et animations doivent provenir EXCLUSIVEMENT de `DESIGN.md` et de la référence visuelle `design-reference/prise-prototype.html`.
3. **Constitution** : Lis et applique toujours `.specify/memory/constitution.md`.
4. **Standards React Native & Expo** : Respecte scrupuleusement les conventions modernes d'Expo SDK 58 et du cours de référence : `https://clement-grosieux-m2-react-native.vercel.app/` (tokens thématiques partagés, Safe Areas, hooks idiomatiques, animations Reanimated 3 sur UI thread).

## Commandes de Vérification Obligatoires
- Compilation TypeScript : `npx tsc --noEmit`
- Tests : `npm test`
- Lancement de l'application : `npx expo start --ios`

## Règle de Complétion
Ne déclare JAMAIS une tâche terminée sans avoir exécuté `npx tsc --noEmit` dans le terminal et vérifié qu'il y a 0 erreur (Exit Code 0).
Si une erreur survient, analyse-la et résous-la toi-même avant de rendre la main.

## Workflow Git
- `main` reste stable : aucun commit direct dessus.
- Une branche par feature Spec Kit, créée depuis `main` à jour avant `/speckit-specify` et nommée comme son dossier de spec (ex. `013-nom-court`). Corrections : `fix/…` ; maintenance : `chore/…`.
- Commits au format Conventional Commits (`feat(NNN): …`, `fix: …`, `chore: …`).
- Avant chaque push : `npx tsc --noEmit` et `npm test` au vert, aucun secret stagé (`.env` jamais versionné).
- Intégration dans `main` par Pull Request sur `origin` (GitHub), puis suppression de la branche.

## Spec Kit Workflow
Utilise les commandes Spec Kit pour structurer le développement :
- `/speckit-specify` pour spécifier un composant ou un écran à partir de `DESIGN.md`.
- `/speckit-plan` pour architecturer l'implémentation.
- `/speckit-tasks` pour découper en sous-tâches vérifiables.
- `/speckit-implement` pour coder avec vérification systématique.
