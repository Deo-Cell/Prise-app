// Coach IA (012 US3) : messages envoyés au LLM, validation de sa réponse JSON, piliers PREP réels, application au résultat.
// Logique pure : aucun appel réseau ici (voir services/groqAnalyzer).
import { declicOf, SHORT_FRAC, type PrepName, type PrepPart, type PriseResult, type Word } from './analysis';
import { strictScore } from './scoring';

export type PillarKey = 'P' | 'R' | 'E' | 'P2';
export type CoachPillar = { key: PillarKey; present: boolean; strength: number; first: number | null };
export type Coach = {
  pillars: CoachPillar[];
  relevance: number;
  depth: number;
  declic: string;
  critique: string;
  axes: string[];
  corrected: string;
  suggestions: string[];
};
export type ChatMessage = { role: 'system' | 'user'; content: string };

export const PILLARS: readonly { key: PillarKey; letter: PrepPart['letter']; name: PrepName }[] = [
  { key: 'P', letter: 'P', name: 'Point' },
  { key: 'R', letter: 'R', name: 'Raison' },
  { key: 'E', letter: 'E', name: 'Exemple' },
  { key: 'P2', letter: 'P', name: 'Point final' },
];
export const DECLIC_MAX_WORDS = 7;
const MAX_AXES = 4;
const MAX_SUGGESTIONS = 4;
const LEVELS = ['découverte', 'initié', 'confirmé', 'avancé', 'expert'] as const;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lexical = (text: string) => text.split(/\s+/).filter((w) => /\p{L}.*\p{L}/u.test(w)).length;

/** Déclic affichable sur le Retour : non vide et ≤ 7 mots lexicaux (constitution I). */
export const fitsDeclic = (text: string) => text.trim().length > 0 && lexical(text) <= DECLIC_MAX_WORDS;

const spokenOf = (words: readonly Word[]) => words.filter((w) => !w.silence);

const SYSTEM = `Tu es un coach d'éloquence française exigeant, juste et précis. Tu évalues une prise de parole orale improvisée sur un sujet donné.
Évalue le FOND (pertinence face au sujet, profondeur, nuance, exemple concret) et la STRUCTURE PREP réelle d'après le contenu, jamais d'après le temps :
- P (Point) : thèse claire qui répond au sujet.
- R (Raison) : justification, « parce que ».
- E (Exemple) : fait, histoire ou cas concret.
- P2 (Point final) : retour à la thèse, renforcée.
Sois strict : un discours hors-sujet, superficiel ou très court a une pertinence et une profondeur faibles. 0,8 et plus se méritent.
Réponds UNIQUEMENT en JSON, avec exactement ces clés :
{
  "relevance": nombre 0–1 (pertinence face au sujet exact),
  "depth": nombre 0–1 (profondeur, nuance, exemple concret),
  "prep": [
    {"pillar": "P", "present": booléen, "strength": nombre 0–1, "first": indice du premier mot du pilier ou null},
    {"pillar": "R", ...}, {"pillar": "E", ...}, {"pillar": "P2", ...}
  ],
  "declic": "conseil le plus utile, 7 mots maximum, tutoiement interdit (vouvoiement)",
  "critique": "2 à 3 phrases sur le fond : ce qui répond au sujet, ce qui manque",
  "axes": ["1 à 4 éléments de réponse pertinents face au sujet : thèse, nuance, contre-argument, exemple concret"],
  "corrected": "réponse orale corrigée, 80 à 140 mots, qui améliore ce que l'orateur a voulu dire, balisée [Point] … [Raison] … [Exemple] … [Point final] …",
  "suggestions": ["2 à 4 suggestions concrètes : vocabulaire plus précis, précision, rhétorique"]
}
Les indices "first" renvoient aux mots numérotés de la transcription, croissants d'un pilier au suivant. Pilier absent : "present": false, "first": null.
Écris en français, vouvoie l'orateur, sans markdown.`;

/** Messages du coach : sujet exact, durées, niveau 1–5 et transcription numérotée (FR-007). */
export function coachMessages({
  topic,
  level,
  durationSec,
  spokenSec,
  words,
}: {
  topic: string;
  level?: number;
  durationSec: number;
  spokenSec: number;
  words: readonly Word[];
}): ChatMessage[] {
  const lvl = clamp(Math.round(level ?? 3), 1, 5);
  const numbered = spokenOf(words)
    .map((w, i) => `${i}:${w.text}`)
    .join(' ');
  const user = [
    `Sujet : « ${topic} »`,
    `Durée prévue : ${Math.round(durationSec)} s · durée parlée : ${Math.round(spokenSec)} s`,
    `Niveau d'exigence : ${lvl}/5 (${LEVELS[lvl - 1]})`,
    `Transcription numérotée (tics compris) :`,
    numbered,
  ].join('\n');
  return [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: user },
  ];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v != null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const strList = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

/** Nombre 0–1 ; accepte un pourcentage (> 1 et ≤ 100). */
function unit(v: unknown): number | null {
  const n = typeof v === 'string' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return null;
  return Math.round(clamp(n > 1 ? n / 100 : n, 0, 1) * 100) / 100;
}

const bool = (v: unknown) => v === true || v === 'true';

function suggestion(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (!isObj(v)) return '';
  const from = str(v.original);
  const to = str(v.suggestion);
  const why = str(v.explanation);
  const head = from && to ? `« ${from} » → « ${to} »` : from || to;
  return [head, why].filter(Boolean).join(' : ');
}

/** Réponse du coach validée et bornée (FR-008) ; incomplète ⇒ null (coach absent). */
export function parseCoach(raw: unknown, spokenCount: number): Coach | null {
  if (!isObj(raw)) return null;
  const relevance = unit(raw.relevance);
  const depth = unit(raw.depth);
  const critique = str(raw.critique);
  const corrected = str(raw.corrected);
  if (relevance == null || depth == null || !critique || !corrected) return null;

  const list = Array.isArray(raw.prep) ? raw.prep : isObj(raw.prep) ? PILLARS.map((p) => (raw.prep as Record<string, unknown>)[p.key]) : [];
  const pillars: CoachPillar[] = [];
  for (const [i, p] of PILLARS.entries()) {
    const item = list.find((x) => isObj(x) && str(x.pillar).toUpperCase() === p.key) ?? list[i];
    if (!isObj(item)) return null;
    const present = bool(item.present);
    const first = typeof item.first === 'number' && Number.isFinite(item.first) && spokenCount > 0 ? clamp(Math.floor(item.first), 0, spokenCount - 1) : null;
    pillars.push({ key: p.key, present, strength: present ? (unit(item.strength) ?? 0.5) : 0, first: present ? first : null });
  }

  return {
    pillars,
    relevance,
    depth,
    declic: str(raw.declic),
    critique,
    axes: strList(raw.axes).slice(0, MAX_AXES),
    corrected,
    suggestions: (Array.isArray(raw.suggestions) ? raw.suggestions.map(suggestion).filter(Boolean) : []).slice(0, MAX_SUGGESTIONS),
  };
}

/** Piliers du coach placés sur les mots de la Partition (R5) : débuts croissants, absent ⇒ part vide. */
export function partsFromCoach(words: readonly Word[], pillars: readonly CoachPillar[]): PrepPart[] {
  const spokenIdx = words.flatMap((w, i) => (w.silence ? [] : [i]));
  const n = words.length;
  let floor = 0;
  let firstPresent = true;
  const starts = PILLARS.map((_, i) => {
    const p = pillars[i];
    if (!p?.present) return null;
    const at = p.first != null && spokenIdx.length ? spokenIdx[clamp(p.first, 0, spokenIdx.length - 1)] : floor;
    const s = firstPresent ? 0 : Math.max(floor, at);
    firstPresent = false;
    floor = s;
    return s;
  });
  return PILLARS.map((p, i) => {
    const start = starts[i];
    const nextStart = starts.slice(i + 1).find((s): s is number => s != null) ?? n;
    const pillar = pillars[i];
    // Absent : part nulle placée juste avant le pilier présent suivant.
    if (start == null) return { letter: p.letter, name: p.name, first: nextStart, last: nextStart - 1, present: false, strength: 0 };
    return { letter: p.letter, name: p.name, first: start, last: nextStart - 1, present: true, strength: pillar.strength };
  });
}

/** Résultat local + verdict du coach : piliers réels, barème avec pertinence et profondeur, déclic ≤ 7 mots. */
export function applyCoach(result: PriseResult, coach: Coach, { elapsedSec, durationSec }: { elapsedSec: number; durationSec: number }): PriseResult {
  const parts = partsFromCoach(result.words, coach.pillars);
  const frac = durationSec > 0 ? clamp(elapsedSec / durationSec, 0, 1) : 0;
  const score = strictScore({
    words: result.words,
    parts,
    elapsedSec,
    durationSec,
    spokenSec: result.spokenSec,
    relevance: coach.relevance,
    depth: coach.depth,
  });
  const declic = fitsDeclic(coach.declic) ? coach.declic : declicOf(parts, result.tics, { short: frac < SHORT_FRAC });
  return { ...result, parts, score, declic, coach };
}

const TAG = /\[(point final|point|raison|exemple)\]/gi;
const TAG_NAME: Record<string, PrepName> = { 'point final': 'Point final', point: 'Point', raison: 'Raison', exemple: 'Exemple' };

/** Version corrigée découpée en balises PREP (affichées en magenta) et texte. */
export function prepSpans(corrected: string): { tag: PrepName | null; text: string }[] {
  const out: { tag: PrepName | null; text: string }[] = [];
  let last = 0;
  for (const m of corrected.matchAll(TAG)) {
    const before = corrected.slice(last, m.index).trim();
    if (before) out.push({ tag: null, text: before });
    out.push({ tag: TAG_NAME[m[1].toLowerCase()], text: TAG_NAME[m[1].toLowerCase()] });
    last = (m.index ?? 0) + m[0].length;
  }
  const rest = corrected.slice(last).trim();
  if (rest) out.push({ tag: null, text: rest });
  return out;
}
