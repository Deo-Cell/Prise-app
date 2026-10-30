// Partition du Retour (DESIGN.md §5.3) — positions en fraction [0 ; 1] de la prise. Logique pure.
import type { PrepPart, Word } from './analysis';
import { formatClock } from './clock';

export const wordIndexAt = (pos: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor(pos * n)));

export const wordX = (i: number, n: number) => (i + 0.5) / n;

export type KaraokeWord = { text: string; offset: number; tic: boolean };

// 5 mots centrés sur le mot courant.
export const karaoke = (words: readonly Word[], k: number): KaraokeWord[] =>
  [-2, -1, 0, 1, 2].map((offset) => {
    const w = words[k + offset];
    return { text: w?.text ?? '', offset, tic: w?.tic ?? false };
  });

// Bande PREP : un segment par temps, proportionnel à sa longueur dans les mots prononcés.
export const band = (parts: readonly PrepPart[], n: number) =>
  parts
    .map((p) => ({ present: p.present, share: Math.max(0, Math.min(p.last + 1, n) - Math.min(p.first, n)) / n }))
    .filter((b) => b.share > 0);

/** Fenêtre de réécoute d'un tic : de 2 mots avant à 3 mots après. */
export const ticWindow = (i: number, n: number): [number, number] => [Math.max(0, (i - 2) / n), Math.min(1, (i + 3) / n)];

export const segmentWindow = (p: PrepPart, n: number): [number, number] => [
  Math.min(1, p.first / n),
  Math.min(1, (Math.min(p.last, n - 1) + 1) / n),
];

export const playLabel = ({ playing, pos }: { playing: boolean; pos: number }, spokenSec: number) =>
  playing ? 'Pause' : pos > 0 && pos < 0.999 ? 'Reprendre l’écoute' : `Réécouter · ${formatClock(spokenSec)}`;
