import type { Coach } from '../src/features/prise/coach';

// Réponse JSON type du coach (012) : 4 piliers indexés sur les mots parlés.
export const COACH_RAW = {
  relevance: 0.9,
  depth: 0.8,
  prep: [
    { pillar: 'P', present: true, strength: 0.9, first: 0 },
    { pillar: 'R', present: true, strength: 0.8, first: 10 },
    { pillar: 'E', present: true, strength: 0.7, first: 20 },
    { pillar: 'P2', present: true, strength: 0.85, first: 40 },
  ],
  declic: 'Votre exemple porte : ouvrez par lui.',
  critique: 'Vous répondez au sujet avec nuance. Il manque un contre-argument.',
  axes: ['Pardonner n’est pas excuser.', 'Le pardon libère d’abord celui qui pardonne.'],
  corrected: '[Point] On ne doit pas tout pardonner. [Raison] Car certains actes détruisent la confiance. [Exemple] Une trahison répétée… [Point final] Pardonner, oui, mais pas à n’importe quel prix.',
  suggestions: ['Remplacez « truc » par « acte ».', { original: 'du coup', suggestion: 'dès lors', explanation: 'Connecteur plus soutenu.' }],
};

export const coachFixture = (over: Partial<Coach> = {}): Coach => ({
  pillars: [
    { key: 'P', present: true, strength: 0.9, first: 0 },
    { key: 'R', present: true, strength: 0.8, first: 10 },
    { key: 'E', present: true, strength: 0.7, first: 20 },
    { key: 'P2', present: true, strength: 0.85, first: 40 },
  ],
  relevance: 0.9,
  depth: 0.8,
  declic: COACH_RAW.declic,
  critique: COACH_RAW.critique,
  axes: COACH_RAW.axes,
  corrected: COACH_RAW.corrected,
  suggestions: ['Remplacez « truc » par « acte ».', '« du coup » → « dès lors » : Connecteur plus soutenu.'],
  ...over,
});
