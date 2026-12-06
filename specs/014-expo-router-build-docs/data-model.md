# Data Model — 014

| Route | Fichier | Présentation | Données (`handoff`) |
|---|---|---|---|
| `/splash` | splash.tsx | fondu | — |
| `/gate` | gate.tsx | fondu | — |
| `/seuil`, `/seuil/sheet` | seuil/ | pile + feuille fitToContents | contrôleur partagé |
| `/` , `/atelier` | (tabs)/ | onglets | — |
| `/prise` | prise.tsx | fullScreenModal, sans geste | `PriseParams` |
| `/prise-error` | prise-error.tsx | fullScreenModal, sans geste | `PriseState` |
| `/retour` | retour.tsx | fullScreenModal, sans geste | `RetourParams` |
| `/prep` | prep.tsx | formSheet fitToContents | `{ from: PriseParams }` |
| `/transcript` | transcript.tsx | formSheet 0,6 / 1 | `{ words }` |
| `/coach` | coach.tsx | formSheet 0,6 / 1 | `{ coach }` |
| `/profile` | profile.tsx | formSheet 1 | — |

`PriseState` = `{ prise, outcome, result?, saved?, done?, defi? }`.
