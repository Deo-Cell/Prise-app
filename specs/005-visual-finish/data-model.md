# Data model — 005

- **Initiale** : `initialOf(firstName: string | null | undefined): string` — `''` si absent ou blanc ; sinon premier graphème du prénom sans espaces de tête, en majuscule (fr-FR).
- **Jetons** : palette `cardBorder` (sombre / clair) ; `size.dockLabelLift: 5` ; `size.sealInitial: 15` ; retirés : `size.sealDot`, `size.sealDotOffset`.
