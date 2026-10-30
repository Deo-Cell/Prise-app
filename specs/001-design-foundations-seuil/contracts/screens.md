# Contract — Écrans (textes et mises en page)

Textes exacts (FR-017, FR-022). `⍽` = espace insécable U+00A0. Le compteur inclut le logo « prise » (FR-021).

## Splash — `src/screens/SplashScreen.tsx`

Props : `onDone(): void`. Conteneur plein écran `bg`, centré, gap 26.

| t (s) | Élément | Animation |
|---|---|---|
| 0.2 → 1.8 | Halo 300 px `glow.splash` → transparent 62 %, blur 10 | opacity 0 → 1 → .8, scale .6 → 1.08 → 1 |
| 0 → 0.9 | Anneau 96 px, sweep from 200° violet → magenta → violet, épaisseur ≈ 12,5 % | `ringIn` : rotation + scale, ease (.2,.9,.25,1) |
| 0.55 → 1.35 | Point 36 px `magenta`, lueur 24 | `dotIn` : translate(−8,−6) scale 0 → 1.1 → position finale, ease (.3,1.35,.5,1) |
| ≈ 1.05 | — | `haptic.tap()` |
| 1.1 → 1.8 | « prise » 30/500 −3 % | `wordIn` : opacity 0, translateY 10, blur 6 → net |
| 2.2 → 2.7 | Tout | opacity → 0, scale → 1.06, ease (.4,0,.2,1) ; puis `onDone()` |

Tap n'importe où ⇒ `onDone()` immédiat. Mots visibles : 1.

## Seuil — `src/screens/SeuilScreen.tsx`

Props : `onDone(): void`. Padding 54/22/30. Logo centré (marge haut 44) → zone titre (marge 84, min 80) → Onde 150 (flex 1, centrée) → zone basse 150 px (actions).

| Étape | Titre (36/500, −3 %, balance) | Zone basse | Mots |
|---|---|---|---|
| `welcome` | « Bienvenue sur Prise » lettre par lettre (50 ms, `wordIn` .55 s) | — | 4 |
| `ask` | « Quel est votre prénom⍽? » | « Touchez, puis parlez » 15 `ink2` | 8 |
| `ask[micDenied]` | idem | « Autoriser le micro » | 8 |
| `listening` | idem | « J'écoute… » | 6 |
| `hello` | « Bonjour, {prénom}. » | Pilule « Continuer avec Face ID » + texte « Utiliser un e-mail » | 10 |
| `hello[noBiometric]` | idem | Pilule « Utiliser un e-mail » | 6 |
| `biometric` | panneau Glass `thick` 170², rayon 42, sur voile blur 6 : icône scan 60 px + « Face ID » | masquée (fondu 300 ms) | 5 |
| `biometricOk` | idem, ✓ 52 `magenta` | masquée | 5 |
| `email` | Sheet : « Votre e-mail » 24/500 · champ 58, rayon 20, `input`, placeholder `nom@exemple.fr` · Pilule « Recevoir le code » | masquée | 9 |
| `code` | Sheet : « Code envoyé » · 6 cases (h 62, rayon 18, `input`, bordure `magenta` si remplie, 26/500 tabular) · « Renvoyer » après 30 s | masquée | 7 |

Règle ≤ 12 mots : pendant `biometric*`, `email`, `code`, les actions de la zone basse sont retirées (sinon 13–16 mots visibles). Le titre « Bonjour, {prénom}. » et le logo restent.

Haptiques : `welcome` +1.3 s `tap` · tap Onde `impact` · nom reconnu `success` · chiffre `tap` · code OK / Face ID OK `success` · échec `impact`.
Accessibilité : Onde `accessibilityRole="button"`, label « Dire mon prénom ».

## Home (temporaire) — `src/screens/HomePlaceholder.tsx`
`Ambient` + `Logo` centré. 1 mot. Remplacé par la spec Aujourd'hui.
