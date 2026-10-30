# Interfaces — 004

## src/navigation/types.ts
```ts
export type RootStackParamList = { Splash: undefined; Gate: undefined; Seuil: undefined; Tabs: undefined; Prise: PriseParams; Profile: undefined };
export type TabParamList = { Today: undefined; Atelier: undefined };
export type SeuilStackParamList = { SeuilHome: undefined; SeuilSheet: undefined };
```

## src/navigation/rootScreens.ts (pur)
```ts
export type RootPhase = 'boot' | 'splash' | 'gate' | 'ready';
export function rootScreens(s: { phase: RootPhase; signedIn: boolean }): readonly (keyof RootStackParamList)[];
```

## src/navigation/session.tsx
```ts
export type SessionActions = { signOut(): Promise<void>; startPrise(p: PriseParams): void };
export function useSessionActions(): SessionActions;
```

## src/navigation/navTheme.ts
```ts
export function navigationTheme(t: Theme): ReactNavigation.Theme; // couleurs = tokens, polices = Outfit
```

## src/navigation/AppTabs.tsx
`<AppTabs />` — `useGlassMode() === 'native'` ⇒ barre système (libellés seuls) ; sinon onglets JS + `tabBar` = `FloatingDock` (visible si la route `Tabs` a le focus).

## src/features/seuil/sheetCommand.ts (pur)
```ts
export function sheetCommand(step: SeuilStep, open: boolean): 'open' | 'close' | null;
```

## src/features/input/focusGate.ts (pur)
```ts
export function createFocusGate(): { shouldFocus(s: { ready: boolean; focused: boolean }): boolean; reset(): void };
```

## src/ui/useSettledFocus.ts
```ts
export function useSheetSettled(): boolean;              // transitionEnd (closing=false) ou filet durations.sheet
export function useFocusOnce(ref: RefObject<TextInputInstance | null>, ready: boolean): void;
```

## src/ui/SheetSurface.tsx
`<SheetSurface />` — fond de feuille native selon le mode verre.

## Écrans
- `CodeBoxes` : `+ ready?: boolean` (défaut `true`) ; plus d'`autoFocus`, plus de `Pressable`.
- `ProfileScreen` (ex-`ProfileSheet`) : contenu identique, `ScrollView`, chargement au focus ; `signOut` via `useSessionActions`.
- `SeuilFlow` / `SeuilHome` / `SeuilSheet` : ex-`SeuilScreen` scindé, contrôleur partagé `useSeuilController()`.
