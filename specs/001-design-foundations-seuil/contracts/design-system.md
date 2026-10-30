# Contract — Design system (`src/theme`, `src/ui`)

Interfaces publiques consommées par tous les écrans actuels et futurs. Signatures indicatives (TypeScript).

## `src/theme/theme.ts`

```ts
export type Palette = {
  bg; ink; ink2; ink3; border; track; pillBg; pillInk; tabOn; sheet; input; violet; magenta: string;
  glass: { from; mid; to: string };
  specular: { top; side; bottom: string };
  glow: { ambient; blob; splash: string };       // rgba, research R5
  shadow: ViewStyle;                              // DESIGN.md §2 ombre portée
  blurTint: 'dark' | 'light';
};
export const dark: Palette;   // valeurs DESIGN.md §1.4 à l'identique
export const light: Palette;
export const space  = { xs: 4, s: 8, m: 12, l: 16, xl: 22, xxl: 28 } as const;
export const radius = { field: 20, row: 26, card: 32, slab: 34, sheet: 44, pill: 999 } as const;
export const type: Record<'displayScore'|'displayTimer'|'titleL'|'titleM'|'titleS'|'body'|'caption', TextStyle>; // §3
export const motion: {
  geste:   { damping: 18, stiffness: 220, mass: 1 };
  souffle: { damping: 26, stiffness: 120 };
  breath:  { radPerSec: 1.25, amplitude: 0.025 };
  ease:    { souffle: [.2,.8,.2,1]; geste: [.3,1.25,.5,1]; out: [.4,0,.2,1] };
};
```

Règle : **aucun autre fichier ne déclare de littéral de couleur, rayon, espacement ou durée** (FR-003, SC-001). Vérifié par un test qui scanne `src/` hors `src/theme/`.

## `src/theme/ThemeProvider.tsx`

```ts
<ThemeProvider>{children}</ThemeProvider>
useTheme(): Palette & { scheme: 'dark'|'light'; space; radius; type; motion };
useThemePreference(): { mode: 'system'|'dark'|'light'; setMode(m): Promise<void> };
```

## `src/ui/Glass.tsx`

```ts
<Glass
  level?: 'thin' | 'thick'        // défaut 'thin' ; blur 40 / 70
  radius?: number                 // défaut radius.card (32)
  tint?: string                   // couleur voix ; radial haut-gauche 30 % dark / 16 % light, fondu 60 %
  style?: ViewStyle
>{children}</Glass>
```
Couches (ordre) : BlurView → gradient 160° (`thin`) ou aplat `sheet` (`thick`) → teinte → liseré haut `specular.top` (inset `radius × 0.6`, 1 px) → enfants. Conteneur : `overflow:hidden`, bordure hairline `border`, ombre du thème.

## `src/ui/Ambient.tsx`
Fond d'écran plein : `bg` + halo `glow.ambient` (bas, fondu 62 %) + `glow.blob` (haut-droite). Toujours sous les écrans (FR-005).

## `src/ui/Scrim.tsx`
`<Scrim onPress />` — voile `rgba(0,0,0,0.30)` fondu 300 ms (FR-009).

## `src/ui/Sheet.tsx`
`<Sheet visible onDismiss>` — Scrim + Glass `thick` rayon 44, marges 8, padding 28/22/22, entrée `translateY 110 % → 0` en `spring.souffle`.

## `src/ui/PillButton.tsx` / `src/ui/TextButton.tsx`
- Pill : hauteur 60, rayon 30, `pillBg`/`pillInk`, 17/500, `disabled` → opacité 0.4. Haptique `tap` par défaut.
- Text : hauteur 48, `ink2`, 15/400, hitSlop ≥ 44.

## `src/ui/Logo.tsx`
`<Logo size={26} withWord />` — anneau 1.6 + point `magenta` (cx 14, cy 13.5, r 4.5 sur 24) + « prise » 24/500 −2 %.

## `src/ui/Onde.tsx` (DESIGN.md §5.1)

```ts
<Onde
  size: number                     // 150 sur le Seuil
  mode: 'idle' | 'live'            // 'flash' hors périmètre
  level?: SharedValue<number>      // 0–1, requis en 'live'
  onPress?: () => void
  accessibilityLabel: string
/>
```
Couches halo / anneaux A-B-C / cœur selon le tableau §5.1 ; `amp` lissé 0.14/frame ; `level < 0.05` ⇒ cible 0. Reduce Motion ⇒ pas de rotation.

## `src/ui/haptics.ts` (DESIGN.md §4)

```ts
haptic.tap()     // Effleurement  → selectionAsync
haptic.notch()   // Cran          → impactAsync(Light)
haptic.impact()  // Impact        → impactAsync(Rigid)
haptic.success() // Succès        → notificationAsync(Success)
```
