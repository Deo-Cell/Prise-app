// Transcription réelle → résultat de prise (011 R8) : mots horodatés, tics, silences, énergie, PREP temporel, barème strict (012). Logique pure.
import { declicOf, SHORT_FRAC, SILENCE, type PrepName, type PrepPart, type PriseResult, type Word } from './analysis';
import { PREP_NEED } from './clock';
import { strictScore } from './scoring';
import { markTics, type TimedToken } from './tics';

export type LevelSample = { t: number; v: number }; // temps d'enregistrement (s), niveau 0–1
export type TimedSegment = { text: string; startMs: number; endMs: number };
export type TranscriptChunk = { transcript: string; segments: TimedSegment[] };

export const SILENCE_GAP_SEC = 1;
export const SCORE_EMPTY = 0; // barème strict (012) : aucune parole, aucune note
const ENERGY_MIN = 8;
const ENERGY_SPAN = 34; // bornes des barres de la Partition (8–42)
const ENERGY_UNKNOWN = 20;
const SILENCE_ENERGY = 2;

/** Bandes temporelles PREP = proportions de la bande de la Partition (theme `prepSplit` : 18 / 24 / 38 / 20). */
const PREP_BANDS: readonly { letter: PrepPart['letter']; name: PrepName; share: number }[] = [
  { letter: 'P', name: 'Point', share: 0.18 },
  { letter: 'R', name: 'Raison', share: 0.24 },
  { letter: 'E', name: 'Exemple', share: 0.38 },
  { letter: 'P', name: 'Point final', share: 0.2 },
];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Résultats finaux recollés : cumulatif ⇒ remplacé ; morceau suivant ⇒ ajouté, décalé si ses temps repartent de zéro. */
export function mergeFinals(chunks: readonly TranscriptChunk[]): TranscriptChunk {
  let acc: TranscriptChunk = { transcript: '', segments: [] };
  for (const c of chunks) {
    const text = c.transcript.trim();
    if (!text) continue;
    if (acc.transcript && text.startsWith(acc.transcript)) {
      acc = { transcript: text, segments: c.segments };
      continue;
    }
    const lastEnd = acc.segments.at(-1)?.endMs ?? 0;
    const shift = c.segments.length > 0 && c.segments[0].startMs < lastEnd ? lastEnd : 0;
    acc = {
      transcript: acc.transcript ? `${acc.transcript} ${text}` : text,
      segments: [...acc.segments, ...c.segments.map((s) => ({ ...s, startMs: s.startMs + shift, endMs: s.endMs + shift }))],
    };
  }
  return acc;
}

const split = (text: string) => text.split(/\s+/).filter(Boolean);

/** Un mot par jeton ; segment de plusieurs mots réparti ; sans segments : mots répartis sur la durée parlée. */
export function segmentsToTokens({ transcript, segments }: TranscriptChunk, elapsedSec: number): TimedToken[] {
  if (segments.length === 0) {
    const words = split(transcript);
    const per = words.length ? Math.max(0, elapsedSec) / words.length : 0;
    return words.map((text, i) => ({ text, start: i * per, end: (i + 1) * per }));
  }
  return segments.flatMap((s) => {
    const words = split(s.text);
    const per = (s.endMs - s.startMs) / 1000 / Math.max(1, words.length);
    return words.map((text, i) => ({ text, start: s.startMs / 1000 + i * per, end: s.startMs / 1000 + (i + 1) * per }));
  });
}

/** Niveau moyen pendant le mot ⇒ hauteur de barre 8–42 ; sans relevé : 20. */
export function energyOf(envelope: readonly LevelSample[], start: number, end: number) {
  const inside = envelope.filter((s) => s.t >= start && s.t <= end);
  if (!inside.length) return ENERGY_UNKNOWN;
  const mean = inside.reduce((sum, s) => sum + s.v, 0) / inside.length;
  return ENERGY_MIN + Math.round(clamp(mean, 0, 1) * ENERGY_SPAN);
}

type BuildInput = { tokens: readonly TimedToken[]; envelope: readonly LevelSample[]; elapsedSec: number; durationSec: number };

export function buildResult({ tokens, envelope, elapsedSec, durationSec }: BuildInput): PriseResult {
  const ticked = markTics(tokens);
  const words: Word[] = [];
  ticked.forEach((tk, i) => {
    const prev = ticked[i - 1];
    if (prev && tk.start - prev.end >= SILENCE_GAP_SEC) {
      words.push({ text: SILENCE, start: prev.end, end: tk.start, energy: SILENCE_ENERGY, tic: false, silence: true });
    }
    words.push({ text: tk.text, start: tk.start, end: tk.end, energy: energyOf(envelope, tk.start, tk.end), tic: tk.tic, silence: false });
  });

  const spokenSec = Math.max(0, elapsedSec, ticked.at(-1)?.end ?? 0);
  const frac = durationSec > 0 ? clamp(elapsedSec / durationSec, 0, 1) : 0;
  let from = 0;
  let next = 0; // premier mot non encore rangé
  const parts: PrepPart[] = PREP_BANDS.map((b, i) => {
    const lo = from * spokenSec;
    from += b.share;
    const hi = i === PREP_BANDS.length - 1 ? Infinity : from * spokenSec;
    const first = next;
    while (next < words.length && (words[next].start + words[next].end) / 2 < hi) next += 1;
    const inBand = words.slice(first, next).filter((w) => !w.silence);
    const covered = inBand.reduce((sum, w) => sum + Math.max(0, Math.min(w.end, hi) - Math.max(w.start, lo)), 0);
    const span = Math.min(hi, spokenSec) - lo;
    return {
      letter: b.letter,
      name: b.name,
      first,
      last: next - 1, // bande vide : last = first − 1 (part nulle dans la Partition)
      present: frac >= PREP_NEED[i] && inBand.length > 0,
      strength: Math.round(clamp(span > 0 ? covered / span : 0, 0.2, 1) * 100) / 100,
    };
  });

  const tics = words.filter((w) => w.tic).length;
  const spoken = words.some((w) => !w.silence);
  return {
    words,
    parts,
    tics,
    score: spoken ? strictScore({ words, parts, elapsedSec, durationSec, spokenSec }) : SCORE_EMPTY,
    declic: declicOf(parts, tics, { short: spoken && frac < SHORT_FRAC }),
    spokenSec,
  };
}
