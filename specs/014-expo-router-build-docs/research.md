# Research — 014

## R1 — React Navigation embarqué
- **Constat**: expo-router 58 embarque sa copie de React Navigation (`expo-router/react-navigation`) ; un navigateur créé avec `@react-navigation/*` n'y trouve pas son conteneur.
- **Decision**: hooks et types importés de `expo-router` / `expo-router/react-navigation` ; onglets natifs = `NativeTabs` du routeur ; onglets JS = `Tabs` du routeur + `tabBar` Dock ; feuille du Seuil = `Stack` du routeur.

## R2 — Garde de session
- **Decision**: `Stack.Protected guard` par groupe, calculé par `rootScreens({ phase, signedIn })` (inchangé, testé) : splash, gate, seuil, onglets + écrans modaux. Phase `boot` ⇒ rien (splash natif visible).
- **Alternatives**: `<Redirect>` par écran — duplication et flash.

## R3 — Paramètres
- **Decision**: `handoff(value)` ⇒ clé `h<n>` ; `useHandoff<T>()` lit `?k=` ; clé inconnue ⇒ `<Redirect href="/" />`. Mémoire bornée (50 entrées).

## R4 — Fin de Prise
- **Decision**: `finishPrise({ practice, analyzer }, state)` mutable (`result`, `saved`, `done`, `defi`) ; succès ⇒ `router.replace('/retour')` ; échec ⇒ `router.replace('/prise-error')` avec le même état.

## R5 — Tests
- **Decision**: `renderRouter({ appDir: 'src/app', overrides: { _layout: TestLayout } })` ; `TestLayout` = mêmes fournisseurs avec services injectés + `RootStack`.

## R6 — EAS
- **Decision**: `development` (`developmentClient`, interne, simulateur iOS possible), `preview` (interne, iOS ad hoc via appareils enregistrés, Android `apk`), `production` (`autoIncrement`) ; `appVersionSource: remote` ; variables publiques par profil via `env` / secrets EAS (jamais de clé Groq).
- **expo-updates**: non ajouté (facultatif).

## R7 — Documentation
- README : parcours d'installation vérifiable ; DOC_IA : sources (CLAUDE.md, AGENTS.md, constitution, DESIGN.md, prototype), workflow Spec Kit, outils (Claude Code, skills, MCP), prompts réels tirés de l'historique.
