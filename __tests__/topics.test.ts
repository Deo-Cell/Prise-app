import { nextTopic, topicOfDay, TOPICS } from '../src/features/today/topics';

const NNBSP = ' ';
const REQUESTED = [
  'Doit-on tout pardonner',
  'Que pensez-vous de la religion aujourd’hui',
  'Sommes-nous vraiment libres de nos choix',
  'Faut-il chercher un sens à la vie ou l’inventer',
  'Vaut-il mieux une vérité qui blesse ou un mensonge qui protège',
  'La peur de la mort donne-t-elle sa valeur à la vie',
  'Peut-on rester soi-même sous le regard des autres',
  'Le bonheur est-il un devoir ou un hasard',
  'L’oubli est-il une faiblesse ou une nécessité',
  'Le progrès technique nous rend-il plus humains',
  'Peut-on juger les actes d’hier avec la morale d’aujourd’hui',
  'L’authenticité est-elle possible dans une société de l’image',
];
const last = TOPICS.length - 1;

describe('sujet du jour (012 US5)', () => {
  it('28 questions uniques, courtes, espace fine insécable avant « ? »', () => {
    expect(TOPICS).toHaveLength(28);
    expect(new Set(TOPICS).size).toBe(TOPICS.length);
    for (const q of TOPICS) {
      expect(q.endsWith(`${NNBSP}?`)).toBe(true);
      expect(q.slice(0, -2)).not.toMatch(/\s$/);
      expect(q.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length).toBeLessThanOrEqual(12);
    }
  });

  it('inclut les 12 questions demandées, la première en tête', () => {
    expect(TOPICS[0]).toBe(`Doit-on tout pardonner${NNBSP}?`);
    for (const q of REQUESTED) expect(TOPICS).toContain(`${q}${NNBSP}?`);
  });

  it('thèmes : justice, solitude, courage, temps, amour, culpabilité, doute', () => {
    const all = TOPICS.join(' ').toLowerCase();
    for (const theme of ['justice', 'solitude', 'courage', 'temps', 'amour', 'culpabilité', 'doute']) expect(all).toContain(theme);
  });

  it('premier tirage', () => {
    expect(topicOfDay(null, '2026-10-29')).toEqual({ index: 0, date: '2026-10-29' });
  });

  it('même jour ⇒ inchangé ; nouveau jour ⇒ sujet suivant (boucle)', () => {
    const s = { index: 2, date: '2026-10-29' };
    expect(topicOfDay(s, '2026-10-29')).toBe(s);
    expect(topicOfDay(s, '2026-10-30')).toEqual({ index: 3, date: '2026-10-30' });
    expect(topicOfDay({ index: last, date: '2026-10-29' }, '2026-10-30')).toEqual({ index: 0, date: '2026-10-30' });
  });

  it('↻ passe au suivant sans changer la date', () => {
    expect(nextTopic({ index: last, date: '2026-10-29' })).toEqual({ index: 0, date: '2026-10-29' });
    expect(nextTopic({ index: 4, date: '2026-10-29' })).toEqual({ index: 5, date: '2026-10-29' });
  });

  it('index hors liste (ancien catalogue ou corruption) ⇒ ramené dans la liste', () => {
    expect(topicOfDay({ index: TOPICS.length + 2, date: '2026-10-29' }, '2026-10-29').index).toBe(2);
  });
});
