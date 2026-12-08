import type { TextStyle, ViewStyle } from 'react-native';

// Source unique des tokens — DESIGN.md §1.4 (couleurs, space, radius), §3 (typo), §4 (mouvement).
// Aucune valeur de style ne doit être déclarée ailleurs dans src/.

export type Palette = {
  bg: string;
  ink: string;
  ink2: string;
  ink3: string;
  border: string;
  track: string;
  pillBg: string;
  pillInk: string;
  tabOn: string;
  sheet: string;
  input: string;
  violet: string;
  magenta: string;
  glass: { from: string; mid: string; to: string };
  specular: { top: string; side: string; bottom: string };
  // Conversions sRGB de l'oklch DESIGN.md (research R5)
  glow: { ambient: string; blob: string; splash: string };
  // Cœur de l'Onde (DESIGN.md §5.1)
  core: { from: string; to: string };
  // Teinte de verre : opacité du radial (30 % dark / 16 % light)
  tintAlpha: number;
  // Halo de l'Onde : opacité au centre (55 % dark / 35 % light)
  haloAlpha: number;
  shadow: ViewStyle;
  scrim: string;
  blurTint: 'dark' | 'light';
  // Prototype — molette, interrupteur, dock (002 research R6)
  knob: { from: string; to: string };
  needle: string;
  switchKnob: string;
  dockShadow: ViewStyle;
  cardBorder: string; // contour fin uniforme des verres dessinés (005 R1)
  onAccent: string; // glyphe sur disque dégradé (coche d'un défi fait)
  danger: string; // action destructive (suppression du compte)
};

export const dark: Palette = {
  bg: '#06050C', ink: '#F3F2F8', ink2: 'rgba(243,242,248,0.56)', ink3: 'rgba(243,242,248,0.30)',
  border: 'rgba(225,210,255,0.12)', track: 'rgba(255,255,255,0.12)',
  pillBg: '#F3F2F8', pillInk: '#0B0A12', tabOn: 'rgba(255,255,255,0.12)',
  sheet: 'rgba(22,20,34,0.84)', input: 'rgba(255,255,255,0.07)',
  violet: '#8B5CF6', magenta: '#F0509A',
  glass: { from: 'rgba(255,255,255,0.11)', mid: 'rgba(255,255,255,0.035)', to: 'rgba(255,255,255,0.05)' },
  specular: { top: 'rgba(255,255,255,0.22)', side: 'rgba(255,255,255,0.06)', bottom: 'rgba(255,255,255,0.04)' },
  glow: {
    ambient: 'rgba(152,58,206,0.32)', // oklch(0.55 0.22 310 / .32) ≈ #983ACE
    blob: 'rgba(201,57,179,0.22)', // oklch(0.60 0.22 335 / .22) ≈ #C939B3
    splash: 'rgba(183,68,207,0.45)', // oklch(0.60 0.22 320 / .45) ≈ #B744CF
  },
  core: { from: 'rgba(255,255,255,0.06)', to: 'rgba(6,5,12,0.6)' },
  tintAlpha: 0.3,
  haloAlpha: 0.55,
  shadow: { shadowColor: '#000000', shadowOpacity: 0.35, shadowRadius: 15, shadowOffset: { width: 0, height: 12 } },
  scrim: 'rgba(0,0,0,0.30)',
  blurTint: 'dark',
  knob: { from: '#26233A', to: '#0B0A12' },
  needle: '#FFFFFF',
  switchKnob: '#FFFFFF',
  dockShadow: { shadowColor: '#000000', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } },
  cardBorder: 'rgba(255,255,255,0.08)',
  onAccent: '#FFFFFF',
  danger: '#FF6B6B',
};

export const light: Palette = {
  bg: '#FAFAFC', ink: '#0B0A12', ink2: 'rgba(11,10,18,0.58)', ink3: 'rgba(11,10,18,0.30)',
  border: 'rgba(11,10,18,0.06)', track: 'rgba(11,10,18,0.10)',
  pillBg: '#0B0A12', pillInk: '#FAFAFC', tabOn: 'rgba(11,10,18,0.07)',
  sheet: 'rgba(255,255,255,0.88)', input: 'rgba(11,10,18,0.045)',
  violet: '#8250EE', magenta: '#DE3F89',
  glass: { from: 'rgba(255,255,255,0.92)', mid: 'rgba(255,255,255,0.55)', to: 'rgba(255,255,255,0.70)' },
  specular: { top: '#FFFFFF', side: 'rgba(255,255,255,0.6)', bottom: 'rgba(11,10,18,0.04)' },
  glow: {
    ambient: 'rgba(204,112,242,0.22)', // oklch(0.70 0.20 315 / .22) ≈ #CC70F2
    blob: 'rgba(224,104,216,0.16)', // oklch(0.70 0.20 330 / .16) ≈ #E068D8
    splash: 'rgba(183,68,207,0.45)',
  },
  core: { from: 'rgba(255,255,255,0.7)', to: 'rgba(255,255,255,0.7)' },
  tintAlpha: 0.16,
  haloAlpha: 0.35,
  shadow: { shadowColor: '#281450', shadowOpacity: 0.09, shadowRadius: 15, shadowOffset: { width: 0, height: 12 } },
  scrim: 'rgba(0,0,0,0.30)',
  blurTint: 'light',
  knob: { from: '#FFFFFF', to: '#FFFFFF' },
  needle: '#0B0A12',
  switchKnob: '#FFFFFF',
  dockShadow: { shadowColor: '#000000', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } },
  cardBorder: 'rgba(11,10,18,0.06)',
  onAccent: '#FFFFFF',
  danger: '#D92D20',
};

export const transparent = 'transparent';

// Spectre des stations — DESIGN.md §1.3 : oklch(0.64 0.22 H) converti en sRGB (Souffle ramené dans le gamut).
export const stationColor = {
  souffle: '#846EFF', // 285
  silence: '#A361FB', // 300
  structure: '#C452DD', // 320
  rythme: '#D748C0', // 335
  intonation: '#E63F9F', // 350
  impro: '#F0397A', // 5
} as const;

// Répartition idéale PREP (feuille Méthode PREP) : oklch(0.64 0.22 300 + 16 i), opacité croissante.
export const prepSplit = [
  { letter: 'P', share: 18, color: '#A361FB', alpha: 0.55 },
  { letter: 'R', share: 24, color: '#BE55E4', alpha: 0.67 },
  { letter: 'E', share: 38, color: '#D34AC6', alpha: 0.79 },
  { letter: 'P', share: 20, color: '#E440A3', alpha: 0.91 },
] as const;

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 22, xxl: 28 } as const; // marge écran = 22
export const radius = { field: 20, row: 26, card: 32, slab: 34, sheet: 44, pill: 999 } as const;

/** Hauteur réelle d'Outfit (hhea : ascendante 1000 + descendante 260 / 1000) : en deçà, iOS rogne les glyphes. */
export const fontHeight = 1.26;
/** Interligne minimal pour qu'un texte d'une ligne ne soit ni rogné ni décentré. */
export const glyphLine = (size: number) => Math.ceil(size * fontHeight);

export const font = {
  light: 'Outfit_300Light',
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
} as const;

const t = (size: number, family: string, lineHeight: number, tracking: number): TextStyle => ({
  fontSize: size,
  fontFamily: family,
  lineHeight: Math.round(size * lineHeight),
  letterSpacing: size * tracking,
});

export const type = {
  // Grands chiffres : Outfit mesure 1,26 em (ascendante 1,0 + descendante 0,26) ; un interligne plus petit
  // fait rogner le haut des glyphes par iOS. DESIGN.md prévoit 0,9 / 1,0 : porté à 1,3.
  displayScore: t(112, font.light, 1.3, -0.06),
  displayTimer: { ...t(68, font.light, 1.3, -0.04), fontVariant: ['tabular-nums'] } as TextStyle,
  titleL: t(40, font.medium, 1.05, -0.035),
  titleM: t(36, font.medium, 1.1, -0.03),
  titleS: t(24, font.medium, 1.2, -0.02),
  body: t(17, font.regular, 1.35, 0),
  bodyMedium: t(17, font.medium, 1.35, 0),
  bodyS: t(15, font.regular, 1.35, 0),
  bodySMedium: t(15, font.medium, 1.35, 0),
  caption: t(13, font.regular, 1.3, 0),
} as const;

export const motion = {
  geste: { damping: 18, stiffness: 220, mass: 1 },
  souffle: { damping: 26, stiffness: 120 },
  breath: { radPerSec: 1.25, amplitude: 0.025 },
  ease: {
    souffle: [0.2, 0.8, 0.2, 1],
    geste: [0.3, 1.25, 0.5, 1],
    out: [0.4, 0, 0.2, 1],
    ring: [0.2, 0.9, 0.25, 1],
    dot: [0.3, 1.35, 0.5, 1],
  },
  durations: {
    fade: 300,
    sheet: 500,
    screen: 500,
    splash: 2700,
    splashOutAt: 2200,
    letter: 50,
    welcomeHold: 2700,
    welcomeHaptic: 1300,
    bioDone: 700,
    shake: 300,
    dockFade: 300,
    instant: 200, // Réduire les animations : remplace les ressorts à dépassement
  },
} as const;

// Dimensions de composants issues de DESIGN.md / prototype
export const size = {
  // Prise (008)
  priseOrb: 200,
  priseTopic: 17,
  priseTopicMax: 300,
  priseTopicTop: 44,
  priseSub: 15,
  prepDot: 8,
  prepDotLetter: 11,
  prepDotGlow: 10,
  roundButton: 60,
  pauseBarW: 4,
  pauseBarH: 18,
  playTriangleW: 15,
  playTriangleH: 9,
  priseActionsTop: 32,
  // Retour (008)
  retourTopicTop: 18,
  scoreSuffix: 20,
  declic: 23,
  capsuleH: 56,
  capsuleLetter: 20,
  capsuleRing: 5,
  capsuleStrengthDark: 0.55,
  capsuleStrengthLight: 0.35,
  bubbleRadius: 18,
  bubbleText: 15,
  bubbleHoldMs: 2200,
  partitionPad: 18,
  bandH: 5,
  bandGap: 3,
  waveZone: 66,
  waveBars: 46,
  waveBarW: 2.5,
  waveSilence: 2,
  ticDot: 8,
  ticHit: 44,
  playhead: 1.5,
  karaokeH: 28,
  karaokeText: 17,
  ticBubbleHoldMs: 900,
  nextGlyph: 22,
  // Feuilles PREP et Transcription (008)
  prepCapsule: 48,
  prepSplitH: 30,
  prepSplitRadius: 10,
  sheetTitle: 28,
  transcriptText: 19,
  transcriptLine: 1.6,
  // Atelier (007)
  stationW: 146,
  stationH: 172,
  stationRing: 46,
  stationRingStroke: 4,
  stationCount: 12,
  stationName: 21,
  selectedBorder: 1.5,
  lockedOpacity: 0.45,
  defiRowH: 68,
  defiDot: 32,
  defiDotRing: 2,
  defiDotCore: 10,
  defiTitle: 16,
  defiDur: 14,
  defiGlyph: 14,
  memoryDate: 12,
  memorySubject: 15,
  memoryScore: 28,
  memoryBars: 28,
  memoryBarW: 2,
  memoryBarMax: 13,
  memoryBarH: 18,
  memoryBarAlpha: 0.6,
  sectionLabel: 13,
  pill: 60,
  textButton: 48,
  field: 58,
  codeBox: 62,
  codeRadius: 18,
  seuilOrb: 150,
  logo: 26,
  splashMark: 96,
  splashDot: 36,
  splashHalo: 300,
  splashWord: 30,
  splashDotInset: 10, // margin −10 du prototype : le point se pose décalé (+8, +8)
  splashDotGlow: 12,
  hitMin: 44,
  // Mise en page du Seuil (prototype)
  seuilLogoTop: 44,
  seuilTitleTop: 84,
  seuilTitleMin: 80,
  seuilActions: 150,
  seuilCaptionBottom: 40,
  seuilBottom: 30,
  codeDigit: 26,
  shake: 6,
  enterOffset: 10,
  // Floating Glass Dock (DESIGN.md §5.4)
  dockW: 248,
  dockH: 60,
  dockPad: 5,
  dockTabW: 119,
  dockTabH: 50,
  dockLabelLift: 12, // métrique verticale d'Outfit : libellé recentré à mi-hauteur de la capsule (005 R2)
  dockBottom: 26,
  dockClearance: 110,
  // Sceau (§5.5)
  seal: 42,
  sealInset: 4,
  sealInitial: 15, // initiale du prénom dans le disque central (≈ 27)
  // Molette (§6 + prototype)
  dialH: 104,
  dialRadius: 34,
  dialKnob: 58,
  dialKnobInset: 5,
  needleW: 2,
  needleH: 9,
  needleTop: 6,
  dialValue: 28,
  // Aujourd'hui (prototype écran sujet)
  todayLogo: 22,
  todayBrand: 20,
  todayHeaderTop: 10,
  topicTop: 60,
  topicGap: 14,
  topic: 33,
  topicLabel: 14,
  refresh: 34,
  refreshGlyph: 17,
  orbZone: 210,
  todayOrb: 140,
  todayBottom: 100,
  // Feuille Profil (§5.5)
  profileTop: 58,
  handleW: 36,
  handleH: 5,
  printOrb: 120,
  profileName: 28,
  profileSub: 14,
  tileRadius: 24,
  tileValue: 24,
  tileLabel: 12,
  day: 30,
  dayRing: 2,
  dayLabel: 11,
  switchW: 48,
  switchH: 29,
  switchKnob: 25,
  switchInset: 2,
  rowH: 54,
  rowText: 16,
  // États non nominaux (013)
  skeletonDim: 0.45,
  skeletonPulse: 1100,
  skeletonLine: 22,
  offlineH: 28,
  offlineDot: 6,
  offlineText: 12,
  // Lentille du Dock (003 research R5)
  lensStretchMax: 0.25,
  lensSquash: 0.4,
  lensLift: 0.06,
  lensVelocity: 4000,
} as const;

export type Theme = Palette & {
  scheme: 'dark' | 'light';
  space: typeof space;
  radius: typeof radius;
  type: typeof type;
  motion: typeof motion;
  size: typeof size;
};
