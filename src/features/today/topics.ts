import type { TopicState } from '../../services/practice';

// Sujets du jour (012 US5) : questions existentielles, morales et philosophiques, courtes, pour l'oral.
// Typographie française : espace fine insécable (U+202F) avant « ? ».
export const TOPICS = [
  'Doit-on tout pardonner ?',
  'Que pensez-vous de la religion aujourd’hui ?',
  'Sommes-nous vraiment libres de nos choix ?',
  'Faut-il chercher un sens à la vie ou l’inventer ?',
  'Vaut-il mieux une vérité qui blesse ou un mensonge qui protège ?',
  'La peur de la mort donne-t-elle sa valeur à la vie ?',
  'Peut-on rester soi-même sous le regard des autres ?',
  'Le bonheur est-il un devoir ou un hasard ?',
  'L’oubli est-il une faiblesse ou une nécessité ?',
  'Le progrès technique nous rend-il plus humains ?',
  'Peut-on juger les actes d’hier avec la morale d’aujourd’hui ?',
  'L’authenticité est-elle possible dans une société de l’image ?',
  'La justice peut-elle se passer de vengeance ?',
  'Peut-on désobéir à une loi injuste ?',
  'La solitude est-elle une liberté ou une prison ?',
  'Peut-on être heureux seul ?',
  'Le courage, est-ce l’absence de peur ?',
  'Faut-il avoir peur de l’échec ?',
  'Avons-nous vraiment le temps de vivre ?',
  'Le passé nous définit-il ?',
  'Peut-on aimer sans rien attendre en retour ?',
  'L’amour est-il un choix ?',
  'La culpabilité nous rend-elle meilleurs ?',
  'Sommes-nous responsables de ce que nous sommes ?',
  'Le doute est-il une force ou une faiblesse ?',
  'Doit-on toujours dire ce que l’on pense ?',
  'Le travail donne-t-il un sens à la vie ?',
  'Peut-on vraiment changer ?',
] as const;

const wrap = (i: number) => ((i % TOPICS.length) + TOPICS.length) % TOPICS.length;

/** Sujet du jour : inchangé dans la journée, suivant au premier lancement d'un nouveau jour. */
export function topicOfDay(stored: TopicState | null, today: string): TopicState {
  if (!stored) return { index: 0, date: today };
  if (stored.date !== today) return { index: wrap(stored.index + 1), date: today };
  return stored.index === wrap(stored.index) ? stored : { ...stored, index: wrap(stored.index) };
}

export const nextTopic = (s: TopicState): TopicState => ({ index: wrap(s.index + 1), date: s.date });
