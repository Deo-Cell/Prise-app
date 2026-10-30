# Prise — Design Handoff (React Native / Expo)

Référence visuelle : `design-reference/prise-prototype.html` (prototype autonome, ouvrir dans un navigateur).
Direction artistique : **Onde** — la voix est une vibration. Noir studio ou blanc pur, verre liquide, un seul spectre de couleur violet → magenta.

---

## 0. Principes non négociables

1. **≤ 12 mots visibles par écran** (hors sujet du jour). Aucun texte d'instruction : le texte apparaît au toucher (bulle, feuille).
2. **Une action principale par écran**, toujours dans les 40 % bas (zone du pouce).
3. **La couleur = la voix.** Violet/magenta uniquement pour ce qui concerne la parole (orbe, tics, PREP, progression). Jamais pour la déco.
4. **Pas de gamification ronflante** : pas d'XP, pas de titres, pas de badges.
5. **Le verre hiérarchise** : contenu sur fond, contrôles sur verre, modales sur verre épais.

---

## 1. Design Tokens

### 1.1 Couleurs — Dark « Obsidian Studio »

| Token | Valeur | Usage |
|---|---|---|
| `bg.base` | `#06050C` | Fond OLED (noir légèrement violacé) |
| `ink.primary` | `#F3F2F8` | Texte principal |
| `ink.secondary` | `rgba(243,242,248,0.56)` | Labels, sous-titres (≈ 6:1) |
| `ink.tertiary` | `rgba(243,242,248,0.30)` | Silences « · », éléments inactifs (non-texte) |
| `line.border` | `rgba(225,210,255,0.12)` | Bordure verre |
| `track` | `rgba(255,255,255,0.12)` | Pistes de jauges, barres non jouées |
| `pill.bg` / `pill.ink` | `#F3F2F8` / `#0B0A12` | Bouton primaire (encre inversée) |
| `glass.tabOn` | `rgba(255,255,255,0.12)` | Indicateur d'onglet actif |
| `sheet.bg` | `rgba(22,20,34,0.84)` | Feuilles modales, dock |
| `input.bg` | `rgba(255,255,255,0.07)` | Champs |
| `voice.violet` | `oklch(0.62 0.22 300)` ≈ `#8B5CF6`* | Départ du spectre |
| `voice.magenta` | `oklch(0.70 0.22 350)` ≈ `#F0509A`* | Arrivée du spectre, tics, alertes |
| `glow.ambient` | radial `oklch(0.55 0.22 310 / .32)` → transparent 62 % | Halo bas d'écran |
| `glow.blob` | radial `oklch(0.60 0.22 335 / .22)` → transparent | Halo haut-droite (donne de la matière au verre) |

### 1.2 Couleurs — Light « Pure Atelier »

| Token | Valeur | Usage |
|---|---|---|
| `bg.base` | `#FAFAFC` | Blanc pur froid (jamais crème) |
| `ink.primary` | `#0B0A12` | Texte |
| `ink.secondary` | `rgba(11,10,18,0.58)` | Labels |
| `ink.tertiary` | `rgba(11,10,18,0.30)` | Inactifs |
| `line.border` | `rgba(11,10,18,0.06)` | Bordure verre |
| `track` | `rgba(11,10,18,0.10)` | Pistes |
| `pill.bg` / `pill.ink` | `#0B0A12` / `#FAFAFC` | Bouton primaire |
| `glass.tabOn` | `rgba(11,10,18,0.07)` | Onglet actif |
| `sheet.bg` | `rgba(255,255,255,0.88)` | Feuilles, dock |
| `input.bg` | `rgba(11,10,18,0.045)` | Champs |
| `voice.violet` | `oklch(0.60 0.22 300)` ≈ `#8250EE`* | |
| `voice.magenta` | `oklch(0.64 0.22 350)` ≈ `#DE3F89`* | |
| `glow.ambient` | radial `oklch(0.70 0.20 315 / .22)` | |
| `glow.blob` | radial `oklch(0.70 0.20 330 / .16)` | |

\* Conversions sRGB approximatives. RN ne lit pas `oklch` : utiliser les hex. Vérifier sur device et ajuster à l'œil (P3 si possible via `expo-linear-gradient` + couleurs `display-p3` non supportées → rester en hex).

### 1.3 Spectre des stations (Atelier)
Même lightness/chroma, hue variable : `oklch(0.64 0.22 H)` avec H = 285 Souffle · 300 Silence · 320 Structure · 335 Rythme · 350 Intonation · 5 Impro.

### 1.4 Fichier `theme.ts`

```ts
export const dark = {
  bg: '#06050C', ink: '#F3F2F8', ink2: 'rgba(243,242,248,0.56)', ink3: 'rgba(243,242,248,0.30)',
  border: 'rgba(225,210,255,0.12)', track: 'rgba(255,255,255,0.12)',
  pillBg: '#F3F2F8', pillInk: '#0B0A12', tabOn: 'rgba(255,255,255,0.12)',
  sheet: 'rgba(22,20,34,0.84)', input: 'rgba(255,255,255,0.07)',
  violet: '#8B5CF6', magenta: '#F0509A',
  glass: { from: 'rgba(255,255,255,0.11)', mid: 'rgba(255,255,255,0.035)', to: 'rgba(255,255,255,0.05)' },
  specular: { top: 'rgba(255,255,255,0.22)', side: 'rgba(255,255,255,0.06)', bottom: 'rgba(255,255,255,0.04)' },
  blurTint: 'dark' as const,
};
export const light = {
  bg: '#FAFAFC', ink: '#0B0A12', ink2: 'rgba(11,10,18,0.58)', ink3: 'rgba(11,10,18,0.30)',
  border: 'rgba(11,10,18,0.06)', track: 'rgba(11,10,18,0.10)',
  pillBg: '#0B0A12', pillInk: '#FAFAFC', tabOn: 'rgba(11,10,18,0.07)',
  sheet: 'rgba(255,255,255,0.88)', input: 'rgba(11,10,18,0.045)',
  violet: '#8250EE', magenta: '#DE3F89',
  glass: { from: 'rgba(255,255,255,0.92)', mid: 'rgba(255,255,255,0.55)', to: 'rgba(255,255,255,0.70)' },
  specular: { top: '#FFFFFF', side: 'rgba(255,255,255,0.6)', bottom: 'rgba(11,10,18,0.04)' },
  blurTint: 'light' as const,
};
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 22, xxl: 28 }; // marge écran = 22
export const radius = { field: 20, row: 26, card: 32, slab: 34, sheet: 44, pill: 999 };
```

---

## 2. Liquid Glass — recettes

Bibliothèques : `expo-blur` (`BlurView`), `expo-linear-gradient`. Sur iOS 26+, préférer les matériaux natifs Liquid Glass si exposés (le rendu de lentille/réfraction réelle ne se reproduit pas en JS).

Toutes les surfaces de verre = **3 couches** empilées dans un conteneur `overflow: hidden` + `borderRadius` :

1. `BlurView` (flou de l'arrière-plan)
2. `LinearGradient` 160° (matière du verre)
3. Bordure + liseré spéculaire (refraction stroke)

| Niveau | Usage | Blur (`intensity` expo-blur) | CSS équivalent | Remplissage |
|---|---|---|---|---|
| **Verre fin** | Cartes, rangées, molettes, capsules | 40 | `blur(30px) saturate(160%)` | gradient `glass.from → mid (45 %) → to` |
| **Verre épais** | Feuilles modales, bulles | 70 | `blur(40px) saturate(170–180%)` | aplat `sheet.bg` |
| **Voile** | Backdrop sous modale | — | `blur(6px)` facultatif | `rgba(0,0,0,0.30–0.35)` |

**Bordure de réfraction (specular stroke)**
- Contour : `StyleSheet.hairlineWidth` (≈ 0.33–0.5 px sur Retina) couleur `border`.
- Liseré haut : 1 px `specular.top` (simule la lumière qui frappe l'arête). En RN : `View` absolue `top:0 left:radius right:radius height:hairline` ou `LinearGradient` vertical de 1 px.
- Liseré gauche : `specular.side`, bas : `specular.bottom`.
- Ombre portée — Dark : `0 12 30 rgba(0,0,0,0.35)` · Light : `0 1 2 rgba(0,0,0,0.04)` + `0 12 30 rgba(40,20,80,0.09)`.

**Teinte de verre (dalles de mesure, stations, cursus)** : ajouter sous le gradient un radial depuis le coin haut-gauche : `voice.hue` à 30 % (dark) / 16 % (light), fondu à 60 %.

**Règle d'usage** : le verre n'a de sens que s'il y a quelque chose derrière. Toujours garder `glow.ambient` (bas) et `glow.blob` (haut-droite) sous les écrans.

```tsx
export function Glass({ radius = 32, level = 'thin', tint, children, style }) {
  const t = useTheme();
  return (
    <View style={[{ borderRadius: radius, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: t.border }, shadow(t), style]}>
      <BlurView intensity={level === 'thick' ? 70 : 40} tint={t.blurTint} style={StyleSheet.absoluteFill} />
      {level === 'thick'
        ? <View style={[StyleSheet.absoluteFill, { backgroundColor: t.sheet }]} />
        : <LinearGradient colors={[t.glass.from, t.glass.mid, t.glass.to]} locations={[0, .45, 1]} start={{x:0,y:0}} end={{x:.35,y:1}} style={StyleSheet.absoluteFill} />}
      {tint && <RadialTint color={tint} />}
      <View pointerEvents="none" style={{ position:'absolute', top:0, left:radius*.6, right:radius*.6, height:1, backgroundColor:t.specular.top }} />
      {children}
    </View>
  );
}
```

---

## 3. Typographie

| Rôle | Police | Remarque |
|---|---|---|
| **Sans (interface + titrage)** | **Outfit** 300 / 400 / 500 (Google Fonts, `@expo-google-fonts/outfit`) | Toute l'app. La direction Onde n'utilise **pas de serif** : le titrage expressif passe par la taille et la graisse légère (300) des chiffres. |
| **Mono (timecodes)** | SF Mono (système) ou `fontVariant: ['tabular-nums']` sur Outfit | Chrono, durées, compteur. |
| Serif | — (non retenue en Onde) | Si besoin d'une voix « citation » plus tard : Newsreader 400. |

Échelle (px = pt RN) — 7 tailles maximum :

| Token | Taille / Graisse / Line-height / Tracking | Usage |
|---|---|---|
| `display.score` | 112 / 300 / 0.9 / −6 % | Score Retour |
| `display.timer` | 68 / 300 / 1.0 / −4 % | Chrono Prise (tabular) |
| `title.l` | 40 / 500 / 1.05 / −3.5 % | Titre d'écran (Atelier) |
| `title.m` | 33–36 / 500 / 1.12 / −2.5 % | Sujet du jour, Seuil (text-wrap balance) |
| `title.s` | 23–28 / 500 / 1.2 / −2 % | Phrase-déclic, valeurs de molette, nom profil |
| `body` | 15–17 / 400–500 / 1.35 | Rangées, karaoké (17), boutons (17/500) |
| `caption` | 12–14 / 400 / 1.3 | Labels (`ink2`), dates |

Règles : sentence case partout, **jamais de capitales mono pour les labels**, espace insécable avant `?` `!` `:` (typographie française).

---

## 4. Mouvement & haptique

Bibliothèques : `react-native-reanimated` v3, `expo-haptics`.

**Deux ressorts seulement**

| Nom | Reanimated `withSpring` | CSS proto | Usage |
|---|---|---|---|
| `spring.geste` | `{ damping: 18, stiffness: 220, mass: 1 }` (léger dépassement) | `cubic-bezier(.3,1.25,.5,1)` .45 s | Dock, aiguilles de molette, interrupteurs, point du logo |
| `spring.souffle` | `{ damping: 26, stiffness: 120 }` (sans rebond) | `cubic-bezier(.2,.8,.2,1)` .5 s | Entrée d'écran (opacity 0→1, translateY 10→0, scale .99→1), feuilles (translateY 110 %→0) |

Respiration ambiante : sinus 1.25 rad/s (période ≈ 5 s), amplitude ≤ 2.5 %.

**Grammaire haptique (4 mots)**

| Mot | `expo-haptics` | Déclencheur |
|---|---|---|
| Effleurement | `selectionAsync()` | Onglet, bouton secondaire, chiffre du code, repère |
| Cran | `impactAsync(Light)` | Molette (durée, niveau), station, interrupteur |
| Impact | `impactAsync(Rigid)` | Début de prise, début d'écoute, élément verrouillé / PREP absent |
| Succès | `notificationAsync(Success)` | Fin de prise, voix calibrée, Face ID OK |
| Pulsation *(coach, optionnel)* | `impactAsync(Soft)` | Chaque tic détecté en direct |

---

## 5. Composants

### 5.1 L'Onde (orbe réactif)
Rendu recommandé : **`@shopify/react-native-skia`** (SweepGradient + masques d'anneau), animé par Reanimated `useFrameCallback`.

Structure (diamètre de référence `s`, conteneur `1.3 s`) :

| Couche | Diamètre | Épaisseur | Remplissage | Animation |
|---|---|---|---|---|
| Halo | 1.25 s | — | radial violet-magenta 55 % (dark) / 35 % (light) → 0 à 66 %, blur 14 | opacity `.5 + amp·.5 + br·.12`, scale `1 + amp·.35 + br·.05` |
| Anneau A | 1.00 s | 4 % | sweep (40°) violet → magenta → violet 20 % → violet, opacity .7 | scale `1 + br·.02 + amp·.10`, rotate `+14°/s` |
| Anneau B | 0.86 s | 15 % (épais) | sweep (200°) magenta → violet → magenta 30 %, glow 10 px (dark) | scale `1 + br·.025 + amp·.20`, rotate `−22°/s − amp·30°` |
| Anneau C | 0.67 s | 5 % | sweep (110°) violet → violet 10 % → magenta | scale `1 + br·.012 + amp·.07`, rotate `+34°/s` |
| Cœur | 0.56 s | plein | dark : radial blanc 6 % → `rgba(6,5,12,.6)` · light : blanc 70 % + ombre | scale `1 − amp·.06` ; **flash tic** : magenta 45 % pendant 350 ms |

- `br` = respiration (0–1, sinus). `amp` = amplitude micro lissée : `amp += (target − amp) × 0.14` par frame.
- Source `target` : niveau RMS du micro normalisé 0–1 (`expo-audio` metering, ~30 Hz). Silence < 0.05 → l'orbe se fige (le silence devient visible).
- États : `idle` (respiration seule) · `live` · `paused` (= idle) · `flash`.
- Tailles : Seuil 150 · Aujourd'hui 140 (c'est le bouton d'enregistrement) · Prise 200 · Profil 120 (« empreinte »).

### 5.2 Capsules PREP
Rangée : 4 capsules `flex:1`, hauteur 56, rayon 28, gap 8 + bouton `?` rond 56.

| État | Fond | Bordure | Lettre | Animation | Toucher |
|---|---|---|---|---|---|
| **Allumée** | verre fin + gradient 135° violet → magenta, opacité = `force × .55` (dark) / `× .35` (light) | hairline `border` | `ink` 20/500 | — | Bulle + lecture du segment dans la Partition · Effleurement |
| **Creuse** (absente) | transparent | 1.5 px `magenta` | `magenta` | pulse opacité .35 ↔ 1, 1.8 s ease-in-out | Bulle magenta · Impact |
| **Bulle** | verre épais, rayon 18, padding 10/16 | hairline | 15/500, `ink` ou `magenta` si absente | entrée souffle, disparaît après 2.2 s | — |

Textes de bulle (seul texte autorisé) : P « Point · Votre idée, en une phrase. » · R « Raison · Pourquoi c'est vrai. » · E « Exemple · Un fait, une histoire. » · P « Point final · Redites l'idée, plus fort. »

Bouton `?` : ouvre la feuille **Méthode PREP** (4 rangées capsule 48 + nom + définition, barre « Répartition idéale » 18 / 24 / 38 / 20 %, pilule « Essayer · 60 s » → lance le défi). Anneau magenta pulsant autour du `?` tant que la feuille n'a jamais été ouverte.

Pendant la Prise : 4 points de 8 px + lettre 11 px sous le chrono ; s'allument (magenta + glow 10 px) quand le segment est détecté.

Détection : transcription horodatée → 1 appel LLM → `[{part:'P'|'R'|'E'|'P2', startMs, endMs, strength:0–1}]`. Absent si non retourné.

### 5.3 La Partition (karaoké + repères)
Carte verre fin, rayon 32, padding 18. De haut en bas :

1. **Bande PREP** — hauteur 5, gap 3, segments proportionnels à leur durée ; présent = gradient violet → magenta, absent = `track`.
2. **Onde** — zone 66 px. Une barre par mot (largeur 2.5, rayon 2, hauteur 8–42 selon l'énergie du mot). Silence (> 1.2 s entre deux mots) = barre de 2 px → un creux visible. Couleurs : non joué `track` · tic non joué violet 45 % · joué `magenta`.
3. **Repères de tic** — point 8 px `magenta` + glow 8, en haut de la zone, à l'abscisse du mot ; zone de toucher 44×44 minimum. Toucher → bulle `« en fait »` au-dessus + lecture de [mot − 2 ; mot + 3] puis disparition 900 ms après.
4. **Tête de lecture** — trait 1.5 px `ink`.
5. **Ligne karaoké** — hauteur 28, 5 mots centrés : courant `ink` 500 opacité 1 · ±1 `ink2` .55 · ±2 `ink2` .25 ; un tic est toujours `magenta`. Fondu 250 ms.

Sous la carte : « Réécouter · 1:36 » (gauche) · « Transcription » (droite, `ink2`) → feuille verre épais, texte 19/1.6, tics soulignés 2 px magenta, silences « · » en `ink3`.

Données : reconnaissance vocale native iOS (`expo-speech-recognition`, on-device, horodatage par mot). Tics = liste de mots (`euh, en fait, du coup, genre, voilà, bah`). Débit = mots / minute.

### 5.4 Barre d'onglets (native iOS)
On utilise **la tab bar native d'Apple** : sur iOS 26 elle est déjà en Liquid Glass (flottante, réfraction réelle, se réduit au scroll). On ne la redessine pas, on lui donne nos icônes.

- Implémentation : `expo-router` **NativeTabs** (`expo-router/unstable-native-tabs`) ou `react-native-bottom-tabs` (UITabBarController natif).
- Onglets : « Aujourd'hui » · « Atelier ». Libellés gérés par le système (SF Pro 10 pt) — ne pas forcer Outfit.
- Teinte sélectionnée : `tintColor = voice.magenta` · non sélectionné : gris système (automatique).
- Masquée pendant Prise et Retour (écrans présentés en modal plein écran / `fullScreenModal`), donc pas de logique de masquage manuelle.
- Haptique : le système gère le retour ; ne pas en ajouter.

**Icônes custom** — `design-reference/icons/`, grille 24 × 24, trait 1.7, rendu *template* (monochrome, teinté par le système) :

| Onglet | Non sélectionné | Sélectionné |
|---|---|---|
| Aujourd'hui | `today.svg` — cercle + point décentré (le logo) | `today-selected.svg` — disque plein, point évidé |
| Atelier | `atelier.svg` — 4 cercles (les stations) | `atelier-selected.svg` — 4 disques pleins |

Contour → plein à la sélection = convention iOS (la forme change, pas seulement la couleur).

Intégration, du plus propre au plus rapide :
1. **SF Symbol custom (recommandé)** : importer les SVG dans l'app *SF Symbols* → *Export Template*, ajouter au catalogue `Assets.xcassets` (via config plugin Expo). Avantage : alignement parfait avec le libellé, graisse adaptée au Dynamic Type.
2. **Image template** : exporter en PNG @2x/@3x (48 et 72 px) ou PDF vectoriel, `renderingMode: 'alwaysTemplate'`, passer via `Icon src={require(...)}`.

Limite : la tab bar native ne colorie qu'en une teinte. Le point magenta sur icône grise vu dans le prototype n'est possible qu'avec un SF Symbol custom en mode *palette* ; sinon toute l'icône sélectionnée passe en magenta, ce qui est très bien.

### 5.5 Sceau profil + feuille de verre
**Sceau (en-tête, droite)** — bouton 42, verre fin rond.
- Anneau intérieur (inset 4, épaisseur ~18 %) : sweep violet → magenta sur **72 %** si la prise du jour n'est pas faite, **100 %** une fois faite (ferme le cercle). Reste en `track`.
- Point central 10 px `magenta`, légèrement décalé (+2, +2) — reprend le logo.
- Toucher : Effleurement → feuille.

**Feuille Profil** — verre épais, `top: 58, left/right/bottom: 8`, rayon 44, entrée `spring.souffle`, fermeture au tap sur le voile ou au glissé vers le bas.
1. Poignée 36 × 5.
2. Empreinte : l'Onde en `idle`, taille 120 · prénom 28/500 · « Empreinte vocale » 14 `ink2`.
3. 3 dalles (rayon 24) : `14 j` Série · `4 h 18` Analysées · `−62 %` Tics (24/500 + label 12).
4. Semaine : 7 pastilles 30 px — faite = gradient violet → magenta ; à faire = contour 2 px magenta.
5. Groupe de réglages (rayon 24, séparateurs hairline) : Face ID (interrupteur 48×29, on = magenta) · Coach haptique · Thème (Sombre / Clair).
6. « Se déconnecter » — rangée verre, texte `magenta`.

---

## 6. Écrans

| Écran | Contenu (dans l'ordre) | Action principale |
|---|---|---|
| **Splash** (2.7 s) | Anneau qui tourne en entrant (.9 s) → point qui se pose au centre puis se décale avec rebond (.55 s) → « prise » qui passe du flou au net (1.1 s) → l'ensemble grossit et s'efface (2.2 s) | Toucher = passer |
| **Seuil** | « Bienvenue sur Prise » lettre par lettre (50 ms/lettre) → « Quel est votre prénom ? » + Onde + « Touchez, puis parlez » → « Bonjour, Alex. » | Face ID · lien « Utiliser un e-mail » (code à 6 chiffres) |
| **Aujourd'hui** | Logo · Sceau · « Aujourd'hui » + ↻ · Sujet · 2 molettes (Durée 1/2/3 min, Niveau 1–5) · Onde | Toucher l'Onde = démarrer |
| **Prise** | Dynamic Island étendue (point magenta + chrono) · sujet en rappel · Onde live · chrono · points PREP | Pause · Terminer |
| **Retour** | Sujet (1 ligne) · Score · Phrase-déclic · Capsules PREP + `?` · Partition · Réécouter / Transcription | Reprendre · → sujet suivant |
| **Atelier** | Titre · Sceau · Stations (scroll horizontal, 146 × 172, anneau de progression) · Défis de la station (rangées 68 : statut, titre ≤ 5 mots, durée) · Mémoire (3 dernières prises avec signature d'onde) | Toucher un défi = lancer la prise |

Molette : anneau sweep 58 px démarrant à 220°, course 78 % (≈ 281°), aiguille 2 × 9 px qui tourne avec `spring.geste`.

Dynamic Island : Live Activity (ActivityKit via module natif / `expo-live-activity`) — point magenta + chrono `tabular-nums` 13/500.

---

## 7. Stack technique recommandée (projet de classe)

| Besoin | Paquet |
|---|---|
| Animation | `react-native-reanimated` |
| Orbe / masques / gradients coniques | `@shopify/react-native-skia` |
| Verre | `expo-blur`, `expo-linear-gradient` |
| Haptique | `expo-haptics` |
| Micro + niveau | `expo-audio` (enregistrement + metering) |
| Transcription | `expo-speech-recognition` (on-device, horodatage par mot) |
| PREP | 1 appel LLM par prise (API Claude ou équivalent) |
| Auth | Supabase Auth (OTP e-mail) + `expo-local-authentication` (Face ID local) |
| Polices | `@expo-google-fonts/outfit` |
| Thème | `useColorScheme()` + override utilisateur |

---

## 8. Accessibilité
- Contraste texte ≥ 4.5:1 (`ink2` validé dans les deux thèmes). Le magenta seul ne porte jamais l'information : la capsule creuse change aussi de forme (contour, pulse).
- Cibles de toucher ≥ 44 pt (repères de tic, `?`, sceau).
- `Reduce Motion` : désactiver la rotation des anneaux et le rebond, garder les fondus.
- VoiceOver : l'Onde = « Démarrer la prise » ; capsule = « Exemple, absent ».
