// Prénom dit au Seuil (011 FR-003) : formules de présentation retirées, premier mot alphabétique retenu. Logique pure.

const LEADING = ['bonjour', 'bonsoir', 'salut', 'hello', 'euh', 'heu', 'hum', 'alors', 'oui', 'bah', 'donc', 'eh', 'et', 'bien', 'voilà', 'voila'];
const INTROS = [
  ['je', "m'appelle"],
  ['moi', "c'est"],
  ['mon', 'prénom', "c'est"],
  ['mon', 'prénom', 'est'],
  ['mon', 'nom', "c'est"],
  ['mon', 'nom', 'est'],
  ['je', 'suis'],
  ["c'est"],
  ["m'appelle"],
];
const NAME = /^\p{L}+(?:['-]\p{L}+)*$/u;
const MAX = 40;

const capitalize = (part: string) => part.charAt(0).toLocaleUpperCase('fr-FR') + part.slice(1);

export function extractFirstName(transcript: string): string | null {
  let words = transcript
    .toLocaleLowerCase('fr-FR')
    .replace(/’/g, "'")
    .replace(/[^\p{L}\p{N}'\s-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (let changed = true; changed && words.length; ) {
    changed = false;
    if (LEADING.includes(words[0])) {
      words = words.slice(1);
      changed = true;
      continue;
    }
    const intro = INTROS.find((p) => p.every((w, k) => words[k] === w));
    if (intro) {
      words = words.slice(intro.length);
      changed = true;
    }
  }

  const word = words[0]?.replace(/^['-]+|['-]+$/g, '');
  if (!word || !NAME.test(word)) return null;
  return word.split('-').map(capitalize).join('-').slice(0, MAX);
}
