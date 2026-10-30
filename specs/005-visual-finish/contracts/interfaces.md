# Interfaces — 005

```ts
// src/features/today/initial.ts
export function initialOf(firstName: string | null | undefined): string;

// src/ui/Seal.tsx
Seal({ progress, initial, onPress, accessibilityLabel }: { progress: number; initial: string; onPress(): void; accessibilityLabel: string })

// src/screens/TodayScreen.tsx
Props += { initial: string }
```
`Glass` : props inchangées ; plus de `testID="glass-specular"` ; bordure `cardBorder`.
