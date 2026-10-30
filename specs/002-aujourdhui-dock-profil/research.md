# Research — 002 Aujourd'hui, Dock et Profil

Base : code livré par 001 (`src/theme`, `src/ui`, `src/services`, `RootRouter`) + `src/services/supabase.ts` ajouté depuis (client et types `Profile`, `Speech`, non encore branché).

## R1. Navigation à onglets + Dock

- **Decision**: étendre le `RootRouter` existant : route `'app'` contenant un `TabsShell` qui garde les deux onglets (`today`, `atelier`) montés, affiche l'onglet actif et superpose le `FloatingDock` ; route `'prise'` (temporaire, plein écran, sans Dock) ; route `'gate'` pour le verrou Face ID (FR-018).
- **Rationale**: 2 onglets, aucun deep link, Dock entièrement custom (§5.4) ; une bibliothèque de navigation imposerait sa tab bar à masquer. Garder les onglets montés évite de recharger Aujourd'hui (US2-AS3).
- **Alternatives considered**: `expo-router` tabs avec `tabBar` custom — reporté : migration possible plus tard, le routeur reste isolé dans `src/navigation/`.

## R2. Glissé vers le bas de la feuille Profil

> **API confirmée (T001, RNGH 3.3.x installé)** : hooks v3 — `usePanGesture({ activeOffsetY, failOffsetX, onUpdate, onDeactivate })` + `<GestureDetector gesture={pan}>` ; événements plats (`e.translationY`, `e.velocityY`) ; callbacks worklets (UI thread). Mock Jest : `react-native-gesture-handler/jestSetup` officiel.

- **Decision**: `react-native-gesture-handler` ~3.3.0 (version SDK 58) ; `GestureHandlerRootView` à la racine ; geste Pan vertical sur la feuille, `translateY` en shared value Reanimated ; fermeture si `translationY > 25 % hauteur` ou `velocityY > 1000`, sinon retour en `spring.souffle`. L'API exacte (builder `Gesture.Pan()` vs hooks v3) est à vérifier dans `node_modules/react-native-gesture-handler` lors de l'implémentation.
- **Rationale**: geste sur le thread UI (constitution V) ; PanResponder tournerait sur le thread JS.
- **Alternatives considered**: PanResponder (pas de dépendance mais JS thread), `@gorhom/bottom-sheet` (trop lourd pour une feuille).

## R3. Feuille Profil vs `Sheet` existant

- **Decision**: ajouter à `src/ui/Sheet.tsx` les props `top?: number` (ancrage haut 58 pour Profil), `dismissOnDrag?: boolean`, `scrollable?: boolean` et une poignée optionnelle (36 × 5, `track`). Comportement 001 inchangé par défaut.
- **Rationale**: un seul composant feuille (DRY), le Seuil continue de l'utiliser tel quel.

## R4. Molette (cadran)

- **Decision**: composant `Dial` : carte `Glass` (h 104, rayon 34) ; cadran 58 pt en Skia — arc `SweepGradient` violet → magenta démarrant à 220°, `track` jusqu'à 78 %, disque intérieur (`knob.from → knob.to` dark, `#FFFFFF` light) ; aiguille `View` 2 × 9 tournant autour du centre en `withSpring(motion.geste)`.
- **Progression** (prototype) : Durée `[20, 40, 60] %` pour 1/2/3 min ; Niveau `niveau × 15,6 %` (5 → 78 %). Angle aiguille = `220° + p × 3,6°`. Anneau animé : `end` de l'arc interpolé en `withSpring(geste)`.
- **Reduce Motion**: `withTiming` 200 ms au lieu du ressort.

## R5. Sceau

- **Decision**: `Seal` — `Glass` rond 42 + Skia : arc sweep violet → magenta de 0 à `72 %` ou `100 %` (épaisseur 18 % du rayon intérieur, retrait 4), reste `track` ; point magenta 10 pt centré + (2, 2). `hitSlop` pour atteindre 44 pt.

## R6. Nouveaux tokens (prototype uniquement)

| Token | Dark | Light | Source |
|---|---|---|---|
| `knob.from` / `knob.to` | `#26233A` / `#0B0A12` | `#FFFFFF` / `#FFFFFF` | proto `knobIn` |
| `needle` | `#FFFFFF` | `#0B0A12` | proto `needle` |
| `switchKnob` | `#FFFFFF` | `#FFFFFF` | proto interrupteur |
| `dockShadow` | `0 10 30 rgba(0,0,0,.18)` | idem | DESIGN.md §5.4 |

Dimensions ajoutées à `size` : dock (248, 60, 30, 5, 119, 50, 26, 110), seal (42, 4, 10), dial (104, 34, 58, 2, 9), today (topicTop 60, orbZone 210, todayOrb 140, refresh 34), profile (sheetTop 58, handle 36×5, print 120, tile radius 24, day 30, switch 48×29 / 25, row 54).

## R7. Persistance (point d'extension distant)

- **Decision**: nouveau port `PracticeRepository` (`src/services/practice.ts`) : `getSettings / setSettings` (durée, niveau), `getPrefs / setPrefs` (faceIdLock, hapticCoach), `getStats` (statistiques de profil), `getTopic / setTopic`. Implémentation `LocalPracticeRepository` sur `expo-secure-store` ; `getStats` initialise au premier appel les valeurs du prototype (FR-016). Injecté via `ServicesProvider`.
- **Rationale**: la future implémentation Supabase (`Profile.streak_count`, `total_speaking_seconds`, table `Speech`) se branche sur le même port sans toucher aux écrans. `supabase.ts` n'est **pas** importé dans cette fonctionnalité (pas de clé configurée, évite le chargement du client au démarrage).
- **Alternatives considered**: écrire directement dans `Store` (001) — mélangerait session/profil et données d'entraînement.

## R8. Sujet du jour

- **Decision**: `topicOfDay(date, stored)` pur : si `stored.date` ≠ date locale du jour ⇒ index `(stored.index + 1) % 5` et nouvelle date ; ↻ ⇒ index suivant, même date. Liste = 5 sujets du prototype (`src/features/today/topics.ts`).

## R9. Statistiques et semaine

- **Decision**: fonctions pures `formatStreak(14) → '14 j'`, `formatAnalysed(258 min) → '4 h 18'`, `formatTics(-62) → '−62 %'` (signe moins U+2212, espace insécable avant `%`), `weekDots(doneDays, today)` → 7 pastilles lun → dim, `sealProgress(todayDone) → 0.72 | 1`. Les données démo cochent les 6 jours précédant aujourd'hui.

## R10. Verrou Face ID à l'ouverture (FR-018)

- **Decision**: `RootRouter` : après le Splash, si session + profil et `prefs.faceIdLock` et `biometric.isAvailable()` ⇒ route `gate` (fond Ambient + logo) qui appelle `biometric.authenticate()` ; succès ⇒ `app`, échec/annulation ⇒ `seuil`. L'interrupteur est désactivé si la biométrie est indisponible.

## R11. Déconnexion

- **Decision**: ajouter `clearSession()` au `Store` (001) ; « Se déconnecter » ⇒ `clearSession()` puis route `seuil`. Le profil local est conservé.
