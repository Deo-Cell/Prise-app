// Barème strict sur 100 (012 US4, data-model) : contenu 40, structure 25, fluidité 20, complétude 15, puis plafonds. Logique pure.
import type { PrepPart, Word } from './analysis';

export type ScoreInput = {
  words: readonly Word[];
  parts: readonly PrepPart[];
  elapsedSec: number;
  durationSec: number;
  spokenSec: number;
  /** Pertinence face au sujet (coach), 0–1 ; absente ⇒ note ≤ 84. */
  relevance?: number;
  /** Profondeur (nuance, exemple concret), 0–1. */
  depth?: number;
};

export const LONG_SILENCE_SEC = 3;
export const PACE_MIN = 110; // mots/min
export const PACE_MAX = 170;
const MIN_WORDS = 30;
const DISTINCT_TARGET = 80;
const ELITE = 85;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export type Fluency = { wordCount: number; distinct: number; ticsPerMin: number; wpm: number; longSilences: number };

export function fluencyOf(words: readonly Word[], spokenSec: number): Fluency {
  const spoken = words.filter((w) => !w.silence);
  const minutes = Math.max(1, spokenSec) / 60;
  const distinct = new Set(spoken.filter((w) => !w.tic).map((w) => w.text.toLocaleLowerCase('fr').replace(/[^\p{L}’'-]/gu, ''))).size;
  return {
    wordCount: spoken.length,
    distinct,
    ticsPerMin: spoken.filter((w) => w.tic).length / minutes,
    wpm: spoken.length / minutes,
    longSilences: words.filter((w) => w.silence && w.end - w.start >= LONG_SILENCE_SEC).length,
  };
}

export function strictScore({ words, parts, elapsedSec, durationSec, spokenSec, relevance, depth }: ScoreInput): number {
  const f = fluencyOf(words, spokenSec);
  if (f.wordCount === 0) return 0;
  const coached = relevance != null;
  const rel = clamp(relevance ?? 0, 0, 1);
  const dep = clamp(depth ?? 0, 0, 1);
  const frac = durationSec > 0 ? clamp(elapsedSec / durationSec, 0, 1) : 0;

  const content = coached ? 40 * (0.6 * rel + 0.4 * dep) : 20 * Math.min(1, f.distinct / DISTINCT_TARGET);
  const structure = parts.reduce((sum, p) => sum + (p.present ? 6.25 * clamp(p.strength, 0, 1) : 0), 0);
  const pace = f.wpm < PACE_MIN ? (PACE_MIN - f.wpm) / 10 : f.wpm > PACE_MAX ? (f.wpm - PACE_MAX) / 10 : 0;
  const fluency = Math.max(0, 20 - Math.min(10, 2.5 * f.ticsPerMin) - Math.min(6, pace) - Math.min(6, 2 * f.longSilences));
  const completeness = 15 * frac;

  let cap = 100;
  if (frac < 0.25) cap = Math.min(cap, 35);
  else if (frac < 0.5) cap = Math.min(cap, 55);
  else if (frac < 0.75) cap = Math.min(cap, 75);
  if (f.wordCount < MIN_WORDS) cap = Math.min(cap, 40);
  if (coached && rel < 0.4) cap = Math.min(cap, 45);
  else if (coached && rel < 0.6) cap = Math.min(cap, 60);
  const elite =
    coached &&
    rel >= 0.8 &&
    dep >= 0.75 &&
    parts.length === 4 &&
    parts.every((p) => p.present && p.strength >= 0.6) &&
    f.ticsPerMin <= 2 &&
    frac >= 0.9;
  if (!elite) cap = Math.min(cap, ELITE - 1);

  return Math.round(clamp(content + structure + fluency + completeness, 0, cap));
}
