// Tics de langage (011 FR-009) : expressions normalisées, la plus longue d'abord ; une expression = un mot, un tic.

export type TimedToken = { text: string; start: number; end: number }; // secondes de l'enregistrement
export type TicToken = TimedToken & { tic: boolean };

export const TIC_PHRASES = [
  'euh',
  'heu',
  'hum',
  'bah',
  'ben',
  'bref',
  'voilà',
  'voila',
  'genre',
  'du coup',
  'en fait',
  'tu vois',
  'tu sais',
  'en gros',
  'on va dire',
  'je veux dire',
] as const;

const PHRASES = TIC_PHRASES.map((p) => p.split(' ')).sort((a, b) => b.length - a.length);
/** Hésitations allongées par le moteur : « euhh », « heuu », « hmm ». */
const HESITATION = /^(h?e+u+h*|hu+m+|hm+)$/;

export const normalizeWord = (w: string) =>
  w
    .toLocaleLowerCase('fr-FR')
    .replace(/’/g, "'")
    .replace(/[^\p{L}\p{N}'-]/gu, '');

// « ce genre de livre » : nom, pas tic.
const isGenreNoun = (next: string | undefined) => !!next && (next === 'de' || next.startsWith("d'"));

export function markTics(tokens: readonly TimedToken[]): TicToken[] {
  const norm = tokens.map((t) => normalizeWord(t.text));
  const out: TicToken[] = [];
  for (let i = 0; i < tokens.length; ) {
    const hit = PHRASES.find((p) => p.every((w, k) => norm[i + k] === w) && !(p.length === 1 && p[0] === 'genre' && isGenreNoun(norm[i + 1])));
    const len = hit?.length ?? (HESITATION.test(norm[i]) ? 1 : 0);
    if (len) {
      const part = tokens.slice(i, i + len);
      out.push({ text: part.map((t) => t.text).join(' '), start: part[0].start, end: part[len - 1].end, tic: true });
      i += len;
    } else {
      out.push({ ...tokens[i], tic: false });
      i += 1;
    }
  }
  return out;
}
