// Initiale du Sceau (005 R3) : premier graphème du prénom, en majuscule française ; vide sans prénom.
export function initialOf(firstName: string | null | undefined): string {
  const name = firstName?.trim();
  if (!name) return '';
  const first =
    typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter('fr', { granularity: 'grapheme' }).segment(name)[Symbol.iterator]().next().value?.segment ?? ''
      : Array.from(name)[0];
  return first.toLocaleUpperCase('fr-FR');
}
