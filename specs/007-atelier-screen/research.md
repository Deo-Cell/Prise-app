# Research — 007 Atelier

## R1 — Données et persistance
- **Decision** : `PracticeRepository` += `getAtelier()/setAtelier()` (progression : défis faits par station, stations débloquées, station sélectionnée) et `getHistory()` (prises passées). Graines = prototype (`stationsData`, `history`), écrites au premier accès comme `getStats` (002 FR-016). Clés SecureStore `prise.atelier`, `prise.history`.
- **Dates de Mémoire** : stockées en date locale ISO, relatives au jour de la graine (−1, −6, −8 j) ; affichage « Aujourd'hui » / « Hier » / « 24 oct. » par fonction pure.
- **Alternatives** : Supabase — hors périmètre (point d'extension conservé).

## R2 — Logique pure (`src/features/atelier/`)
- `STATIONS` (6, ordre et teintes DESIGN.md §1.3, défis du prototype), `defiStatus(done, i)` → `done | current | upcoming`, `completeDefi(progress, station, i)` (n'avance que pour le défi en cours ; station complète ⇒ déblocage de la suivante verrouillée), `initialStation(progress)`, `signature(seed, n=28, max=13)` (port exact de `sig` du prototype, déterministe), `shortDate(date, today)`.

## R3 — Teintes des stations
- **Decision** : `oklch(0.64 0.22 H)` converti en sRGB (jetons `stationColor` dans theme.ts) : 285 `#846EFF`, 300 `#A361FB`, 320 `#C452DD`, 335 `#D748C0`, 350 `#E63F9F`, 5 `#F0397A` (Souffle légèrement hors gamut, ramené). Fond de carte = `Glass` avec `tint` (radial haut-gauche, `tintAlpha` 30 % sombre / 16 % clair, DESIGN.md §2).

## R4 — Rendu
- Carte station : `Glass` 146 × 172, rayon `radius.slab` (34), contour 1,5 à la teinte si sélectionnée, opacité 0,45 si verrouillée ; anneau Skia 46 (piste `track` + arc à la teinte, départ midi), compte `n/total` 12 `ink2`, nom 21/500.
- Rangée défi : `Glass` fin, hauteur 68, rayon `radius.row` (26) ; pastille 32 : fait = disque dégradé violet → magenta + ✓ blanc ; en cours = anneau 2 magenta + point 10 ; à venir = cercle `track` + cadenas (lucide `Lock`, demandé par l'utilisateur ; le prototype n'a qu'un cercle), rangée à 0,45.
- Carte Mémoire : `Glass` rayon 26, date 12 `ink2`, sujet 15/500 sur une ligne, 28 barres 2 × h (≤ 16) violet à 60 %, score 28/400.
- Sceau : hook partagé `useSealState()` (progression du jour + initiale, au focus) pour Aujourd'hui et Atelier.

## R5 — Lancement et achèvement
- Toucher un défi `done|current` ⇒ `startPrise({ topic: titre, durationSec, level, defi: { station, index } })` + impact. `PriseRoute` : « Terminer » ⇒ si `defi`, `completeDefi` puis `setAtelier` ⇒ `goBack`. Atelier relit au focus.
- Haptiques : station = `notch` (Cran), verrouillé = `impact` (Rigid), DESIGN.md §4.
