import type { TopicState } from '../../services/practice';

// Sujets du prototype, dans l'ordre.
export const TOPICS = [
  'Racontez le jour où vous avez surmonté votre plus grande peur.',
  'Défendez une idée impopulaire que vous croyez juste.',
  'Présentez un objet du quotidien comme une œuvre d’art.',
  'Convainquez-nous de lire votre livre préféré.',
  'Décrivez votre ville à quelqu’un qui ne la verra jamais.',
] as const;

const wrap = (i: number) => ((i % TOPICS.length) + TOPICS.length) % TOPICS.length;

/** Sujet du jour : inchangé dans la journée, suivant au premier lancement d'un nouveau jour. */
export function topicOfDay(stored: TopicState | null, today: string): TopicState {
  if (!stored) return { index: 0, date: today };
  if (stored.date !== today) return { index: wrap(stored.index + 1), date: today };
  return stored.index === wrap(stored.index) ? stored : { ...stored, index: wrap(stored.index) };
}

export const nextTopic = (s: TopicState): TopicState => ({ index: wrap(s.index + 1), date: s.date });
