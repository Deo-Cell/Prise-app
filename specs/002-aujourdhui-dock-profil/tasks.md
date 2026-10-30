---

description: "Task list — 002 Écran Aujourd'hui, Sceau profil et Floating Glass Dock"
---

# Tasks: Écran Aujourd'hui, Sceau profil et Floating Glass Dock

**Input**: Design documents from `specs/002-aujourdhui-dock-profil/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: Inclus — constitution III (tests unitaires + `npx tsc --noEmit` exit 0 avant tout « Done »). Tests écrits d'abord, en échec avant l'implémentation.

**Organization**: Tâches groupées par user story ; chaque story est testable indépendamment.

**Références** : valeurs de style uniquement via `src/theme/theme.ts` (DESIGN.md §5.4, §5.5, §6 + prototype écran `sujet`, dock, feuille `profil`) ; textes exacts et dimensions : [contracts/ui.md](./contracts/ui.md) ; ports : [contracts/services.md](./contracts/services.md).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 (Aujourd'hui), US2 (Dock), US3 (Sceau + Profil)

---

## Phase 1: Setup (Shared Infrastructure)

- [X] T001 Installer `react-native-gesture-handler` (~3.3.0, version SDK 58) avec `npx expo install react-native-gesture-handler` ; lire `node_modules/react-native-gesture-handler/lib/typescript/index.d.ts` pour confirmer l'API exposée (`Gesture.Pan()` + `GestureDetector`, ou hooks v3) et noter le choix en tête de `specs/002-aujourdhui-dock-profil/research.md` › R2
- [X] T002 [P] Ajouter dans `jest.setup.ts` un mock de `react-native-gesture-handler` : `GestureHandlerRootView` et `GestureDetector` rendent leurs enfants (`View`), `Gesture.Pan()` renvoie un builder chaînable dont chaque méthode retourne lui-même (ou l'équivalent hooks selon T001)
- [X] T003 Envelopper l'arbre de `App.tsx` dans `<GestureHandlerRootView style={{ flex: 1 }}>` (au-dessus de `SafeAreaProvider`) ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tokens, persistance, routage `app` / `prise` — requis par les 3 stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T004 Étendre `src/theme/theme.ts` : dans `Palette` + `dark` / `light` ajouter `knob: { from, to }` (dark `#26233A` → `#0B0A12`, light `#FFFFFF` → `#FFFFFF`), `needle` (dark `#FFFFFF`, light `#0B0A12`), `switchKnob` (`#FFFFFF` les deux), `dockShadow` (`{ shadowColor: '#000000', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } }` les deux) ; dans `size` ajouter `dockW 248, dockH 60, dockPad 5, dockTabW 119, dockTabH 50, dockBottom 26, dockClearance 110, seal 42, sealInset 4, sealDot 10, sealDotOffset 2, dialH 104, dialRadius 34, dialKnob 58, dialKnobInset 5, needleW 2, needleH 9, needleTop 6, dialValue 28, todayLogo 22, todayBrand 20, todayHeaderTop 10, topicTop 60, topicGap 14, topic 33, refresh 34, orbZone 210, todayOrb 140, todayBottom 100, profileTop 58, handleW 36, handleH 5, printOrb 120, profileName 28, tileRadius 24, tileValue 24, day 30, dayRing 2, dayLabel 11, switchW 48, switchH 29, switchKnob 25, switchInset 2, rowH 54` ; `motion.durations` ajouter `dockFade: 300` ; `npm test` (theme.test : mêmes clés dark/light) vert
- [X] T005 [P] Écrire `__tests__/practice.test.ts` (mock secure-store mémoire de `jest.setup.ts`, réinitialisé via `__reset` en `beforeEach`) : `getSettings()` sans données ⇒ `{ durationSec: 120, level: 3 }` ; valeurs invalides (`durationSec: 90`, `level: 7`, JSON corrompu) ⇒ défauts ; `getPrefs()` ⇒ `{ faceIdLock: false, hapticCoach: true }` ; aller-retour `set*/get*` ; `getStats('2026-10-29')` au premier appel ⇒ `{ streakDays: 14, analysedMinutes: 258, ticsChangePct: -62, doneDates: ['2026-10-23', …, '2026-10-28'] (6 jours), seeded: true }` ; second appel avec une autre date ⇒ mêmes valeurs (initialisation unique) ; `getTopic()` ⇒ `null` puis aller-retour
- [X] T006 Créer `src/services/practice.ts` selon [contracts/services.md](./contracts/services.md) : types `Duration = 60 | 120 | 180`, `Level = 1 | 2 | 3 | 4 | 5`, `PracticeSettings`, `Preferences`, `TopicState { index: number; date: string /* YYYY-MM-DD */ }`, `ProfileStats { streakDays: number ≥ 0; analysedMinutes: number ≥ 0; ticsChangePct: number | null; doneDates: string[]; seeded: true }` ; interface `PracticeRepository` ; `localPractice` sur `expo-secure-store` (clés `prise.practice`, `prise.prefs`, `prise.topic`, `prise.stats`), lecture JSON protégée, « valeur hors liste ⇒ défaut » ; `getStats(today)` initialise la démo (6 jours précédant `today`) ; helper exporté `localDate(d = new Date()) → 'YYYY-MM-DD'` (heure locale) — rendre T005 vert
- [X] T007 [P] Ajouter `clearSession(): Promise<void>` à l'interface `Store` et à `secureStore` dans `src/services/store.ts` (`SecureStore.deleteItemAsync('prise.session')`) ; ajouter `clearSession` à `test-utils/memoryStore.ts`
- [X] T008 Ajouter `practice: PracticeRepository` (défaut `localPractice`) au type `Services` et à la valeur de `src/services/ServicesProvider.tsx` ; créer `test-utils/memoryPractice.ts` (implémentation mémoire de `PracticeRepository` avec état initial injectable)
- [X] T009 [P] Créer `src/screens/PrisePlaceholder.tsx` : props `{ topic: string; durationSec: number; level: number; onDone(): void }` ; `Ambient testID="prise"` + sujet en rappel `type.bodyS` `ink2` (1 ligne, `numberOfLines={1}`) + `TextButton` « Terminer » ⇒ `onDone` ; padding safe area + `space.xl`
- [X] T010 Créer `src/navigation/TabsShell.tsx` : props `{ onStart(p: { topic: string; durationSec: number; level: number }): void; onSignOut(): void; dockVisible: boolean }` ; état `tab: 'today' | 'atelier'` (défaut `'today'`) ; les deux onglets restent montés (`display: 'none'` sur l'inactif) ; rend provisoirement un `Ambient` vide par onglet (remplacé en US1/US2) ; expose un slot pour le Dock et la feuille Profil (remplis en US2/US3)
- [X] T011 Modifier `src/navigation/RootRouter.tsx` : `Route = 'boot' | 'splash' | 'gate' | 'seuil' | 'app' | 'prise'` ; remplacer `'home'` par `'app'` (rend `TabsShell`) ; route `'prise'` rend `PrisePlaceholder` avec les paramètres reçus de `onStart`, `onDone` ⇒ `'app'` (onglet conservé : `TabsShell` reste monté sous la prise, masqué) ; `onSignOut` ⇒ `store.clearSession()` puis `'seuil'` ; supprimer `src/screens/HomePlaceholder.tsx` ; adapter `__tests__/rootRouter.test.tsx` (`testID 'home'` → `'today'` posé sur l'onglet Aujourd'hui de `TabsShell`) ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: après le Seuil, l'app affiche la coque à onglets ; la route prise et la déconnexion existent.

---

## Phase 3: User Story 1 - Préparer la prise du jour (Priority: P1) 🎯 MVP

**Goal**: écran Aujourd'hui complet : en-tête logo + Sceau (statique ici), sujet du jour + ↻, molettes Durée/Niveau persistantes, Onde 140 qui ouvre la prise.

**Independent Test**: scénarios 1–4 et 6 de [quickstart.md](./quickstart.md) ; relance ⇒ réglages conservés.

### Tests for User Story 1 ⚠️

- [X] T012 [P] [US1] Écrire `__tests__/dials.test.ts` pour `src/features/today/dials.ts` : `nextDuration(120)=180`, `nextDuration(180)=60`, `nextDuration(60)=120` ; `nextLevel(3)=4`, `nextLevel(5)=1` ; `durationProgress(60|120|180) = 0.20 | 0.40 | 0.60` ; `levelProgress(n) = n × 0.156` (`levelProgress(5)=0.78`) ; `needleAngle(p) = 220 + p × 360` (degrés) ; `formatDuration(120) = '2:00'`
- [X] T013 [P] [US1] Écrire `__tests__/topics.test.ts` pour `src/features/today/topics.ts` : `TOPICS.length === 5` (textes du prototype) ; `topicOfDay(null, '2026-10-29') ⇒ { index: 0, date: '2026-10-29' }` ; même date ⇒ inchangé ; date différente ⇒ `index + 1` (boucle `4 → 0`) ; `nextTopic({ index: 4, date }) ⇒ { index: 0, date }` (même date)
- [X] T014 [P] [US1] Écrire `__tests__/todayWords.test.ts` : avec `countWords` de `src/features/seuil/copy.ts`, `TODAY_COPY` (`src/features/today/copy.ts`) + valeurs extrêmes (`'3:00'`, `'5'`) + labels du Dock ⇒ ≤ 12 mots et exactement 8 ; ↻ compte 0

### Implementation for User Story 1

- [X] T015 [P] [US1] Créer `src/features/today/dials.ts` (fonctions pures de T012, durées `[60, 120, 180]`) — rendre T012 vert
- [X] T016 [P] [US1] Créer `src/features/today/topics.ts` : `TOPICS` = les 5 sujets du prototype dans l'ordre (« Racontez le jour où vous avez surmonté votre plus grande peur. », « Défendez une idée impopulaire que vous croyez juste. », « Présentez un objet du quotidien comme une œuvre d’art. », « Convainquez-nous de lire votre livre préféré. », « Décrivez votre ville à quelqu’un qui ne la verra jamais. ») ; `topicOfDay(stored, today)`, `nextTopic(state)` — rendre T013 vert
- [X] T017 [P] [US1] Créer `src/features/today/copy.ts` : `TODAY_COPY = { brand: 'prise', label: 'Aujourd’hui', refreshA11y: 'Autre sujet', duration: 'Durée', level: 'Niveau', startA11y: 'Démarrer la prise', sealA11y: 'Profil' }` — rendre T014 vert
- [X] T018 [US1] Créer `src/ui/Dial.tsx` selon [contracts/ui.md](./contracts/ui.md) › Dial : `Pressable` + `Glass` (hauteur `size.dialH`, rayon `size.dialRadius`, padding `0 14 0 20`, `flex: 1`) ; texte gauche (`type.caption` `ink2` + valeur `size.dialValue`/500 ls −2 % `tabular-nums`) ; cadran `size.dialKnob` : Canvas Skia — arc `track` de 0 à 78 % démarrant à 220°, arc `SweepGradient` violet → magenta de 0 à `progress` (shared value animée en `withSpring(motion.geste)`), disque intérieur inset `size.dialKnobInset` (`RadialGradient` `knob.from → knob.to` centré 40 %/30 %) ; aiguille `Animated.View` `size.needleW × size.needleH`, `needle`, top `size.needleTop`, rotation `needleAngle(progress)` autour du centre du disque en `withSpring(motion.geste)` (Reduce Motion ⇒ `withTiming` 200 ms) ; `haptic.notch()` au toucher ; `accessibilityRole="adjustable"` + `accessibilityValue`
- [X] T019 [US1] Créer `src/ui/Seal.tsx` selon research R5 (version statique `progress` 0.72 | 1, sans feuille) : `Pressable` `size.seal` rond + `Glass` rayon `size.seal / 2` ; Canvas Skia : anneau inset `size.sealInset`, épaisseur 18 % du rayon intérieur, arc `track` complet puis arc `SweepGradient` violet → magenta de 0 à `progress` démarrant en haut ; point `magenta` `size.sealDot` centré + (`sealDotOffset`, `sealDotOffset`) ; `hitSlop` pour ≥ 44 pt ; `haptic.tap()`
- [X] T020 [US1] Créer `src/screens/TodayScreen.tsx` selon [contracts/ui.md](./contracts/ui.md) › TodayScreen : `Ambient testID="today"` ; padding `insets.top + space.s / space.xl / size.todayBottom` ; en-tête (marge `size.todayHeaderTop`) `Logo size={size.todayLogo}` + « prise » `size.todayBrand`/500 · `Seal` (progress via `practice.getStats` + `sealProgress`, ou 0.72 tant que US3 absent ; `onPress` ⇒ prop `onOpenProfile`) ; bloc sujet (marge `size.topicTop`, gap `size.topicGap`) : rangée label `TODAY_COPY.label` 14 `ink2` + bouton ↻ (`Pressable` `Glass` rond `size.refresh`, glyphe « ↻ » 17 `ink2`, `accessibilityLabel` `refreshA11y`, `haptic.tap()`), sujet `size.topic`/500 lh 1.14 ls −2.5 % `numberOfLines={5}` `adjustsFontSizeToFit` entrant en `Enter` keyé par l'index ; `<View style={{ flex: 1 }} />` ; rangée `Dial` Durée + `Dial` Niveau (gap `space.m`) ; zone `size.orbZone` centrée avec `Onde size={size.todayOrb} mode="idle"` `accessibilityLabel` `startA11y`
- [X] T021 [US1] Câbler l'état dans `src/screens/TodayScreen.tsx` : au montage `practice.getSettings()` et `practice.getTopic()` ⇒ `topicOfDay(stored, localDate())` puis `practice.setTopic` si changé ; ↻ ⇒ `nextTopic` + `setTopic` ; molettes ⇒ `nextDuration`/`nextLevel` + `practice.setSettings` (écriture immédiate) ; Onde ⇒ `haptic.impact()` + `onStart({ topic: TOPICS[index], durationSec, level })` ; recalcul du sujet sur `AppState` `active` (changement de jour)
- [X] T022 [US1] Brancher `TodayScreen` dans l'onglet `today` de `src/navigation/TabsShell.tsx` (`onStart` ⇒ prop) ; ajouter à `__tests__/rootRouter.test.tsx` : avec session + profil et `memoryPractice` vide, Home affiche `2:00` et `3` ; toucher « Démarrer la prise » ⇒ `testID 'prise'` puis « Terminer » ⇒ `testID 'today'` ; toucher Durée ⇒ `practice` contient `durationSec: 180` ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: US1 complète — Aujourd'hui fonctionne seul (sans Dock ni feuille).

---

## Phase 4: User Story 2 - Naviguer par le Dock (Priority: P1)

**Goal**: capsule de verre à 2 onglets avec indicateur glissant, masquée pendant la prise.

**Independent Test**: scénario 5 de [quickstart.md](./quickstart.md) + absence du Dock sur Splash, Seuil et prise.

### Tests for User Story 2 ⚠️

- [X] T023 [P] [US2] Écrire `__tests__/floatingDock.test.tsx` (RNTL, `ThemeProvider` + `memoryStore`, `SafeAreaProvider` initialMetrics) : 2 onglets `accessibilityRole="tab"` libellés « Aujourd’hui » et « Atelier » ; `accessibilityState.selected` sur l'actif ; toucher l'inactif ⇒ `onChange('atelier')` + `Haptics.selectionAsync` appelé ; toucher l'actif ⇒ `onChange` non appelé
- [X] T024 [P] [US2] Ajouter à `__tests__/rootRouter.test.tsx` : Dock présent (`getByRole('tab', { name: 'Atelier' })`) sur l'onglet Aujourd'hui ; absent sur `splash`, `seuil` et `prise` ; toucher « Atelier » ⇒ `testID 'atelier'` visible, retour « Aujourd’hui » ⇒ `testID 'today'`

### Implementation for User Story 2

- [X] T025 [US2] Créer `src/ui/FloatingDock.tsx` selon [contracts/ui.md](./contracts/ui.md) › FloatingDock : conteneur absolu centré `bottom = max(insets.bottom, 0) + size.dockBottom`, largeur `size.dockW`, hauteur `size.dockH` ; `Glass level="thick"` rayon `size.dockH / 2` + `dockShadow` ; padding `size.dockPad` ; indicateur `Animated.View` `size.dockTabW × size.dockTabH` rayon `size.dockTabH / 2` `tabOn`, `translateX` 0 ou `size.dockTabW` en `withSpring(motion.geste)` (Reduce Motion ⇒ `withTiming` 200 ms) ; 2 `Pressable` `flex: 1` `accessibilityRole="tab"` texte `type.bodySMedium` `ink` / `ink2` ; `haptic.tap()` puis `onChange` uniquement si la clé diffère ; prop `visible` ⇒ opacité 0/1 en `withTiming(motion.durations.dockFade)` + `pointerEvents` — rendre T023 vert
- [X] T026 [P] [US2] Créer `src/screens/AtelierPlaceholder.tsx` : `Ambient testID="atelier"`, titre « Atelier » `type.titleL` `ink`, padding safe area + `space.xl`, `paddingBottom: size.dockClearance`
- [X] T027 [US2] Dans `src/navigation/TabsShell.tsx` : onglet `atelier` ⇒ `AtelierPlaceholder` ; rendre `FloatingDock` au-dessus des onglets avec `active={tab}`, `onChange={setTab}`, `visible={dockVisible}` ; dans `src/navigation/RootRouter.tsx` passer `dockVisible = route === 'app'` (le Dock s'efface en fondu à l'entrée en prise) — rendre T024 vert ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: US1 + US2 — navigation complète entre onglets.

---

## Phase 5: User Story 3 - Sceau et feuille Profil (Priority: P2)

**Goal**: anneau 72 %/100 % du Sceau, feuille Profil (empreinte, dalles démo, semaine, réglages, déconnexion), verrou Face ID à l'ouverture.

**Independent Test**: scénarios 7–11 de [quickstart.md](./quickstart.md).

### Tests for User Story 3 ⚠️

- [X] T028 [P] [US3] Écrire `__tests__/profileStats.test.ts` pour `src/features/today/profileStats.ts` : `formatStreak(14) = '14 j'` (espace insécable) ; `formatAnalysed(258) = '4 h 18'`, `formatAnalysed(0) = '0 h 00'` ; `formatTics(-62) = '−62 %'` (U+2212 + insécable), `formatTics(null) = '—'` ; `weekDots(doneDates, '2026-10-29')` ⇒ 7 éléments lun 27 → dim 2 nov, initiales `L M M J V S D`, `done` selon `doneDates` ; `sealProgress(false) = 0.72`, `sealProgress(true) = 1` ; `isTodayDone(stats, today)`
- [X] T029 [P] [US3] Ajouter à `__tests__/rootRouter.test.tsx` : toucher « Profil » ⇒ feuille avec « Alex », « 14 j », « Série », « Tics », « Se déconnecter » ; toucher « Thème » ⇒ préférence de thème `light` dans `memoryStore` ; toucher « Se déconnecter » ⇒ `state.session === null` et `testID 'seuil'` ; avec `faceIdLock: true` + biométrie dispo, après le splash ⇒ `authenticateAsync` appelé ; résultat annulé ⇒ `seuil`, succès ⇒ `today`

### Implementation for User Story 3

- [X] T030 [P] [US3] Créer `src/features/today/profileStats.ts` (fonctions pures de T028 ; semaine commençant le lundi, dates locales `YYYY-MM-DD`) — rendre T028 vert
- [X] T031 [P] [US3] Créer `src/ui/Switch.tsx` selon [contracts/ui.md](./contracts/ui.md) › Switch : piste `size.switchW × size.switchH` rayon `size.switchH / 2`, fond interpolé `track` → `magenta` sur 300 ms ; pastille `size.switchKnob` `switchKnob` + ombre légère (`shadowOpacity .2`, `shadowRadius 2`, offset y 2, couleur `#000000` via token `dark.shadow.shadowColor`), `left` `size.switchInset` ↔ `size.switchW − size.switchKnob − size.switchInset` en `withSpring(motion.geste)` ; `accessibilityRole="switch"` ; `disabled` ⇒ opacité .4 et sans effet ; `haptic.notch()`
- [X] T032 [US3] Étendre `src/ui/Sheet.tsx` (comportement par défaut inchangé pour le Seuil) : props `top?: number` (ancrage `top` + `bottom: space.s`, sinon ancrage bas actuel), `handle?: boolean` (poignée `size.handleW × size.handleH` rayon 3 `track`, centrée), `scrollable?: boolean` (contenu dans `ScrollView`), `padding?: { top; horizontal; bottom }` ; `dismissOnDrag?: boolean` : geste Pan vertical (API confirmée en T001) sur la poignée + en-tête, `translateY` suit le doigt (≥ 0), relâché ⇒ fermeture si `translationY > 0.25 × hauteur` ou `velocityY > 1000`, sinon retour `withSpring(motion.souffle)` ; touchers ignorés pendant l'animation
- [X] T033 [US3] Créer `src/screens/ProfileSheet.tsx` selon [contracts/ui.md](./contracts/ui.md) › ProfileSheet : props `{ visible; onClose(); onSignOut() }` ; `Sheet top={size.profileTop} handle dismissOnDrag scrollable padding={{ top: 14, horizontal: 20, bottom: 24 }}` ; `Onde size={size.printOrb} mode="idle"` (`accessibilityLabel` « Empreinte vocale ») ; prénom `store.getProfile()` `size.profileName`/500 ls −3 % marge −6 (omis si absent) ; « Empreinte vocale » 14 `ink2` ; 3 dalles `Glass` rayon `size.tileRadius` padding 14/14/12, valeur `size.tileValue`/500 + label `type.caption` 12 `ink2` (« Série », « Analysées », « Tics ») ; semaine : 7 pastilles `size.day` (faite = `LinearGradient` 135° violet → magenta ; à faire = bordure `size.dayRing` `magenta`) + initiale `size.dayLabel` `ink2` ; groupe `Glass` rayon `size.tileRadius` : rangées `size.rowH` padding 0 16, séparateurs hairline `border`, texte 16 `ink` : « Face ID » + `Switch` (désactivé si `biometric.isAvailable()` faux), « Coach haptique » + `Switch`, « Thème » + « Sombre »/« Clair » `ink2` (toucher ⇒ `setMode(scheme === 'dark' ? 'light' : 'dark')` + `haptic.notch()`) ; « Se déconnecter » : rangée `Glass` `size.rowH` rayon `size.tileRadius` texte 16 `magenta` ⇒ `onSignOut`
- [X] T034 [US3] Brancher dans `src/navigation/TabsShell.tsx` : état `profileOpen` ; `Seal` de `TodayScreen` ⇒ ouvre `ProfileSheet` (`haptic.tap()`) ; `onSignOut` ⇒ ferme la feuille puis prop `onSignOut` ; `TodayScreen` lit `practice.getStats(localDate())` ⇒ `Seal progress={sealProgress(isTodayDone(...))}` ; préférences via `practice.getPrefs/setPrefs`
- [X] T035 [US3] Ajouter la route `gate` dans `src/navigation/RootRouter.tsx` (data-model › RootRoute) : après le splash, si session + profil et `practice.getPrefs().faceIdLock` et `biometric.isAvailable()` ⇒ `gate` (`Ambient` + `Logo withWord`) qui appelle `biometric.authenticate()` au montage ; `success` ⇒ `haptic.success()` + `app` ; sinon ⇒ `seuil` — rendre T029 vert ; vérifier `npx tsc --noEmit` exit 0 et `npm test` vert

**Checkpoint**: les 3 stories fonctionnent.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T036 [P] Vérifier `__tests__/styleLiterals.test.ts` vert sur tous les nouveaux fichiers (aucune couleur hors `src/theme`) ; corriger toute valeur numérique de style non issue de `theme.size`/`space`/`radius` dans `src/ui/Dial.tsx`, `src/ui/Seal.tsx`, `src/ui/Switch.tsx`, `src/ui/FloatingDock.tsx`, `src/screens/TodayScreen.tsx`, `src/screens/ProfileSheet.tsx`
- [X] T037 [P] Audit accessibilité : cibles ≥ 44 pt (Sceau, ↻, onglets, interrupteurs), rôles (`tab`, `switch`, `adjustable`, `button`), libellés, Reduce Motion (indicateur, aiguilles, interrupteurs sans dépassement) dans `src/ui/*.tsx`
- [X] T038 Bundle iOS réel : `CI=1 npx expo export --platform ios --output-dir <scratchpad>` sans erreur (valide Skia / gesture-handler hors mocks)
- [ ] T039 Scénarios manuels 1–14 de [quickstart.md](./quickstart.md) sur simulateur (et device pour Face ID) ; comparaison prototype écran `sujet`, dock, `profil` dans les deux thèmes ; consigner les écarts dans `specs/002-aujourdhui-dock-profil/quickstart.md`
- [X] T040 Gates finales affichées au terminal : `npx tsc --noEmit` (exit 0) et `npm test` (tout vert)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → stories.
- **US1 (3)** : dépend de Foundational.
- **US2 (4)** : dépend de Foundational ; T027 touche `TabsShell` après T022 (même fichier) — sinon indépendante de US1.
- **US3 (5)** : dépend de US1 (Sceau dans `TodayScreen`) ; T032 (Sheet) et T031 (Switch) peuvent démarrer dès Foundational.
- **Polish (6)** : après les stories visées.

### Within Each User Story

Tests en échec → logique pure (`src/features/today/*`) → composants `src/ui/*` → écran → câblage `TabsShell` / `RootRouter` → gates.

### Parallel Opportunities

- Setup : T002 en parallèle de T001.
- Foundational : T005, T007, T009 en parallèle (après T004).
- US1 : T012–T014 ; puis T015–T017.
- US2 : T023, T024, T026 en parallèle ; T025 dès Foundational.
- US3 : T028, T029, T030, T031 en parallèle ; T032 dès Foundational.
- Polish : T036, T037.

---

## Parallel Example: User Story 1

```bash
# Tests d'abord :
Task: "dials.test.ts — cycles, progression, angle"
Task: "topics.test.ts — sujet du jour, ↻, boucle"
Task: "todayWords.test.ts — 8 mots hors sujet"

# Logique pure :
Task: "src/features/today/dials.ts"
Task: "src/features/today/topics.ts"
Task: "src/features/today/copy.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Setup + Foundational → coque `app` + prise temporaire.
2. US1 → Aujourd'hui complet, réglages persistants → **STOP and VALIDATE** (quickstart 1–4, 6).

### Incremental Delivery

1. US1 → écran d'accueil réel.
2. US2 → Dock + Atelier temporaire.
3. US3 → Sceau dynamique, feuille Profil, verrou Face ID, déconnexion.
4. Polish → accessibilité, bundle réel, conformité prototype.

---

## Notes

- [P] = fichiers différents, sans dépendance sur une tâche incomplète.
- Aucune couleur en dur hors `src/theme/theme.ts` (test d'audit 001).
- Jamais de tâche « Done » sans `npx tsc --noEmit` exit 0 (CLAUDE.md).
- Supabase (`src/services/supabase.ts`) n'est pas importé dans cette fonctionnalité.
