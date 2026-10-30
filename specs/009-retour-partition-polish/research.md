# Research — 009

## R1 — Densité de la Partition
- **Cause** : `demoAnalysis` coupe la transcription à `max(8, round(frac × 62))` mots ; à 12 s / 120 s → 8 barres, réparties par `space-between` sur ~310 pt (trous de ~40 pt) ; le premier tic est le mot 10 ⇒ aucun repère.
- **Decision** : la transcription de démonstration est toujours complète (62 mots), horodatée sur la durée réellement parlée. Présence PREP, score et déclic restent fonction de la fraction parlée (008 FR-009) ; tics = ceux de la transcription (3).
- **Alternatives** : ré-échantillonner 8 mots en 56 barres — rejeté (densité factice, toujours aucun tic, repères désalignés des mots).

## R2 — Score et chrono rognés
- **Cause** : Outfit mesure 1,26 em (hhea : ascendante 1000, descendante −260, upm 1000) ; iOS rogne le haut du glyphe si `lineHeight` < 1,26 × taille. 0,9 (DESIGN.md) → rogné ; 1,15 → encore rogné.
- **Decision** : jeton `fontHeight = 1.26` ; `displayScore`/`displayTimer` à 1,3 ; test qui garantit `lineHeight ≥ fontHeight × fontSize` pour tous les styles d'affichage.

## R3 — Lettres des capsules
- **Cause** : la lettre (20) hérite du `lineHeight` de `bodyMedium` (23, calculé pour 17) < 1,26 × 20 = 25,2 ⇒ haut rogné et glyphe décalé.
- **Decision** : helper `glyphLine(size) = ceil(size × fontHeight)` ; lettres des capsules, du « ? » et des pastilles de la feuille PREP en `lineHeight: glyphLine(size)`, `includeFontPadding: false`, `textAlign: 'center'`. Avec une boîte de 1,26 em, la majuscule (≈ 0,7 em sous l'ascendante) est centrée à 0,02 em près.
