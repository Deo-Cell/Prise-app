import { nextTopic, topicOfDay, TOPICS } from '../src/features/today/topics';

describe('sujet du jour', () => {
  it('liste du prototype', () => {
    expect(TOPICS).toHaveLength(5);
    expect(TOPICS[0]).toBe('Racontez le jour où vous avez surmonté votre plus grande peur.');
  });

  it('premier tirage', () => {
    expect(topicOfDay(null, '2026-10-29')).toEqual({ index: 0, date: '2026-10-29' });
  });

  it('même jour ⇒ inchangé ; nouveau jour ⇒ sujet suivant (boucle)', () => {
    const s = { index: 2, date: '2026-10-29' };
    expect(topicOfDay(s, '2026-10-29')).toBe(s);
    expect(topicOfDay(s, '2026-10-30')).toEqual({ index: 3, date: '2026-10-30' });
    expect(topicOfDay({ index: 4, date: '2026-10-29' }, '2026-10-30')).toEqual({ index: 0, date: '2026-10-30' });
  });

  it('↻ passe au suivant sans changer la date', () => {
    expect(nextTopic({ index: 4, date: '2026-10-29' })).toEqual({ index: 0, date: '2026-10-29' });
  });

  it('index hors liste ⇒ ramené dans la liste', () => {
    expect(topicOfDay({ index: 12, date: '2026-10-29' }, '2026-10-29').index).toBe(2);
  });
});
