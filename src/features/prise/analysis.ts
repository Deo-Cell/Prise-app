// Résultat d'une prise (DESIGN.md §5.2–5.3) — barème strict (012), données de démonstration
// (`tokens`, `fillerIdx`, `segs`) tant que la reconnaissance vocale n'est pas branchée (008 Assumptions).
import { PREP_NEED } from './clock';
import type { Coach } from './coach';
import { strictScore } from './scoring';

export type Word = { text: string; start: number; end: number; energy: number; tic: boolean; silence: boolean };
export type PrepName = 'Point' | 'Raison' | 'Exemple' | 'Point final';
export type PrepPart = { letter: 'P' | 'R' | 'E'; name: PrepName; first: number; last: number; present: boolean; strength: number };
/** `coach` : verdict du coach IA (012), absent hors Groq. */
export type PriseResult = { words: Word[]; parts: PrepPart[]; tics: number; score: number; declic: string; spokenSec: number; coach?: Coach };

export const SILENCE = '·';

export const DEMO_TOKENS = [
  'Le', 'jour', 'où', 'j’ai', 'eu', 'le', 'plus', 'peur,', SILENCE, 'c’était', 'euh', 'un', 'oral', 'de', 'fin', 'd’année.', SILENCE,
  'Pourquoi ?', 'Parce', 'que', 'je', 'n’avais', 'jamais', 'parlé', 'devant', 'cent', 'personnes.', 'En fait', 'mes', 'mains',
  'tremblaient.', SILENCE, 'Un', 'exemple :', 'la', 'première', 'phrase,', 'je', 'l’ai', 'répétée', 'trois', 'fois.', 'Du coup',
  'j’ai', 'respiré,', SILENCE, 'et', 'j’ai', 'regardé', 'une', 'seule', 'personne.', SILENCE, 'Ce', 'jour-là,', 'j’ai', 'compris',
  'que', 'la', 'peur', 'se', 'traverse.',
] as const;
export const DEMO_TICS = [10, 27, 42] as const;

const SEGS: readonly { letter: PrepPart['letter']; name: PrepName; first: number; last: number; strength: number }[] = [
  { letter: 'P', name: 'Point', first: 0, last: 16, strength: 0.9 },
  { letter: 'R', name: 'Raison', first: 17, last: 31, strength: 0.75 },
  { letter: 'E', name: 'Exemple', first: 32, last: 52, strength: 0.5 },
  { letter: 'P', name: 'Point final', first: 53, last: 61, strength: 0.85 },
];

/** Prise trop courte : moins de la moitié du temps prévu (012 FR-014). */
export const SHORT_FRAC = 0.5;

// Déclic ≤ 7 mots (012 FR-010 : budget du Retour avec « Coach »).
export function declicOf(parts: readonly PrepPart[], tics: number, { short = false }: { short?: boolean } = {}): string {
  if (short) return 'Trop court : allez au bout du temps.';
  const missing = parts.find((p) => !p.present);
  if (missing) return missing.name === 'Point final' ? 'Il manque la conclusion : revenez au Point.' : `Il manque votre ${missing.name}.`;
  return tics >= 3 ? 'Structure nette. Vos tics tombent aux transitions.' : 'Structure nette, voix posée.';
}

const energyOf = (i: number) => 8 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.53 + 1)) * 34);

export function demoAnalysis({ elapsedSec, durationSec }: { elapsedSec: number; durationSec: number }): PriseResult {
  const frac = durationSec > 0 ? Math.min(1, Math.max(0, elapsedSec / durationSec)) : 0;
  // Transcription toujours complète, répartie sur la durée réellement parlée (009 R1) : onde dense, tics visibles.
  const n = DEMO_TOKENS.length;
  const spokenSec = Math.max(0, elapsedSec);
  const per = spokenSec / n;
  const words: Word[] = DEMO_TOKENS.map((text, i) => ({
    text,
    start: i * per,
    end: (i + 1) * per,
    energy: text === SILENCE ? 2 : energyOf(i),
    tic: (DEMO_TICS as readonly number[]).includes(i),
    silence: text === SILENCE,
  }));
  const parts = SEGS.map((s, i) => ({ ...s, present: frac >= PREP_NEED[i] }));
  const tics = words.filter((w) => w.tic).length;
  return {
    words,
    parts,
    tics,
    score: strictScore({ words, parts, elapsedSec, durationSec, spokenSec }),
    declic: declicOf(parts, tics, { short: frac < SHORT_FRAC }),
    spokenSec,
  };
}
