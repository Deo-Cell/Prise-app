# Data model — 004

## RootPhase (RootRouter)

| Valeur | Écrans montés | Transition |
|---|---|---|
| `boot` | aucun | lecture session/profil/prefs/biométrie → `splash` |
| `splash` | `Splash` | fin ou toucher → `gate` si verrou, sinon `ready` |
| `gate` | `Gate` | succès → `ready` ; échec/annulation → `ready` + `signedIn=false` |
| `ready` | `signedIn` ? `Tabs`, `Prise`, `Profile` : `Seuil` | `signOut` → `signedIn=false` ; Seuil terminé → `signedIn=true` |

Fonction pure `rootScreens({ phase, signedIn })` → liste ordonnée des routes autorisées (FR-015, FR-016).

## RootStackParamList

- `Splash`, `Gate`, `Seuil`, `Tabs` : `undefined`
- `Prise` : `PriseParams = { topic: string; durationSec: number; level: number }`
- `Profile` : `undefined`

## TabParamList — `Today`, `Atelier` (libellés `TODAY_COPY.tabs`)

## SeuilStackParamList — `SeuilHome`, `SeuilSheet`

`sheetCommand(step: SeuilStep, open: boolean): 'open' | 'close' | null`
- `step ∈ {email, code}` ∧ ¬open → `'open'`
- `step ∉ {email, code}` ∧ open → `'close'`
- sinon `null`

## FocusGate (par apparition de champ)

État : `requested: boolean`. `shouldFocus({ ready, focused })` → `ready ∧ ¬requested ∧ ¬focused` ; passe `requested` à vrai quand il renvoie vrai. `reset()` à chaque nouvelle apparition (montage).

## SheetSurface (par mode verre 003)

`native` → aucune surface (matériau système) ; `recipe` → `Glass thick` ; `opaque` → aplat `sheet`.
