# Research — 005 finitions visuelles

## R1 — Carte sans liseré
- **Decision** : retirer la vue `glass-specular` de `Glass` ; nouveau jeton de palette `cardBorder` (sombre `rgba(255,255,255,0.08)`, clair = `border` existant `rgba(11,10,18,0.06)`) pour le contour hairline uniforme. Flou + dégradé (`glass.from/mid/to`) conservés ; aplat `sheet` si « Réduire la transparence ».
- **Rationale** : demande explicite, conforme aux captures de la maquette (cartes obsidienne, contour fin).
- **Écart** : DESIGN.md §2 et constitution II (« 3 couches : …, bordure spéculaire ») — la 3ᵉ couche devient le contour fin seul. Jeton `specular` conservé (aucun autre usage supprimé hors `Glass`).
- **Alternatives** : atténuer `specular.top` — rejeté (l'utilisateur demande la suppression du trait).

## R2 — Centrage des libellés du Dock
- **Decision** : `size.dockLabelLift = 5` (était 2), appliqué en `translateY` (déplacement intégral, contrairement à une marge négative dans un conteneur centré).
- **Rationale** : valeur mesurée par l'utilisateur sur iPhone ; jeton ajustable.

## R3 — Initiale dans le Sceau
- **Decision** : fonction pure `initialOf(name)` : `trim`, premier graphème (`Intl.Segmenter` si disponible, sinon premier point de code), `toLocaleUpperCase('fr-FR')` ; `''` si vide. Le Sceau reçoit `initial` ; fond = disque dégradé radial `knob.from → knob.to` (Skia, comme les molettes) ; texte `type.titleS` (Outfit Medium) ramené à `size.sealInitial = 15` pour tenir dans le disque central (≈ 27) ; couleur `ink`. Le point magenta (`sealDot`, `sealDotOffset`) et le verre fin du Sceau sont retirés (le contour reste `cardBorder`).
- **Données** : `TodayRoute` lit `store.getProfile()` à chaque focus (avec les stats) et passe `initial` à `TodayScreen` → `Seal`.
- **A11y** : l'initiale est `importantForAccessibility="no"` / `accessibilityElementsHidden` ; le bouton reste « Profil ».
- **Alternatives** : `charAt(0)` seul — rejeté (casse les emoji / graphèmes composés).
