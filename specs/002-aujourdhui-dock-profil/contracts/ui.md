# Contract — Composants et écrans

Textes exacts ; `⍽` = espace insécable U+00A0. Toutes les valeurs de style viennent de `src/theme/theme.ts` (tokens ajoutés : [research.md R6](../research.md)).

## `src/ui/FloatingDock.tsx`

```ts
<FloatingDock
  tabs: [{ key: 'today', label: 'Aujourd’hui' }, { key: 'atelier', label: 'Atelier' }]
  active: 'today' | 'atelier'
  onChange(key): void            // non appelé si key === active
  visible: boolean               // fondu 300 ms
/>
```
Capsule `Glass level="thick"` 248 × 60 rayon 30 padding 5, centrée, `bottom = insets.bottom + 26` (min 26), ombre `dockShadow`. Indicateur 119 × 50 rayon 25 `tabOn`, `translateX` 0 / 119 en `withSpring(geste)`. Labels `bodySMedium` (15/500), `ink` / `ink2`. `haptic.tap()`. `accessibilityRole="tab"`, `accessibilityState.selected`.

## `src/ui/Dial.tsx`

```ts
<Dial label: string  value: string  progress: number /* 0–0.78 */  onPress(): void  accessibilityLabel: string />
```
`Glass` thin h 104 rayon 34, padding `0 14 0 20`, ligne espace-entre ; gauche : label `caption` (13) `ink2` + valeur 28/500 −2 % tabular ; droite : cadran 58 (R4). `haptic.notch()` au toucher.

## `src/ui/Seal.tsx`

```ts
<Seal progress: 0.72 | 1  onPress(): void />
```
R5. `accessibilityLabel="Profil"`, `haptic.tap()`.

## `src/ui/Switch.tsx`

```ts
<Switch value: boolean  onChange(v): void  disabled?: boolean  accessibilityLabel: string />
```
48 × 29 rayon 15 ; fond `magenta` (on) / `track` (off), transition 300 ms ; pastille 25 `switchKnob` + ombre, `left` 21 / 2 en `withSpring(geste)`. `haptic.notch()`. `disabled` ⇒ opacité .4.

## `src/ui/Sheet.tsx` (étendu)
Nouvelles props : `top?: number`, `handle?: boolean`, `dismissOnDrag?: boolean`, `scrollable?: boolean`, `padding?` (Profil : 14/20/24). Défauts = comportement 001.

## `src/screens/TodayScreen.tsx`

Props : `onStart({ topic, durationSec, level })`, `onOpenProfile()`. Padding `insets.top + 8 / 22 / 100`.

| Zone | Contenu |
|---|---|
| En-tête (marge 10) | `Logo size=22` + « prise » 20/500 · `Seal` |
| Bloc sujet (marge 60, gap 14) | « Aujourd’hui » 14 `ink2` · bouton ↻ 34 rond verre (`accessibilityLabel="Autre sujet"`) · sujet 33/500 lh 1.14 −2.5 %, ≤ 5 lignes (`adjustsFontSizeToFit`) |
| flex | — |
| Molettes (gap 12) | `Dial` « Durée » `1:00`/`2:00`/`3:00` · `Dial` « Niveau » `1`…`5` |
| Zone Onde (h 210) | `Onde size=140 mode=idle`, `accessibilityLabel="Démarrer la prise"` |

Mots visibles (hors sujet) : prise, Aujourd’hui, Durée, 2:00, Niveau, 3 + Dock (Aujourd’hui, Atelier) = **8**.

## `src/screens/ProfileSheet.tsx`

Props : `visible`, `onClose()`, `onSignOut()`. `Sheet top=58 handle dismissOnDrag scrollable`.

1. Poignée 36 × 5 `track`.
2. `Onde size=120 mode=idle` · prénom 28/500 −3 % (marge −6) · « Empreinte vocale » 14 `ink2`.
3. Dalles (marge 22, gap 8) : 3 × `Glass` rayon 24 padding 14/14/12 : valeur 24/500 −3 % + label 12 `ink2` — « Série », « Analysées », « Tics ».
4. Semaine (marge 18, padding 0 6, espace-entre) : 7 × pastille 30 (faite : gradient 135° violet → magenta ; à faire : contour 2 `magenta`) + initiale 11 `ink2` (L M M J V S D).
5. Groupe (marge 22) : `Glass` rayon 24 ; rangées 54, padding 0 16, séparateur hairline `border` : « Face ID » + `Switch` · « Coach haptique » + `Switch` · « Thème » + « Sombre »/« Clair » `ink2`.
6. « Se déconnecter » (marge 12) : rangée `Glass` 54 rayon 24, texte 16 `magenta`.

Exemptée de la règle des 12 mots (spec FR-022) ; aucun texte d'explication.

## Écrans temporaires
- `AtelierPlaceholder` : `Ambient` + titre « Atelier » `titleL`, `paddingBottom 110`.
- `PrisePlaceholder` : `Ambient` + sujet en rappel + `TextButton` « Terminer » ⇒ retour ; sans Dock.
